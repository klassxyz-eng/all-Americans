import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireStaff } from '@/lib/admin/requireAdmin'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    const adminCheck = await requireStaff(supabase, 'can_view_orders')
    if ('response' in adminCheck) {
      return adminCheck.response
    }

    const adminClient = createAdminClient()
    const { data, error } = await (adminClient as any)
      .from('orders')
      .select(`
        *,
        order_items (
          *
        )
      `)
      .eq('id', params.id)
      .single()

    if (error || !data) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ order: data })
  } catch (error) {
    console.error('Error fetching admin order:', error)
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    const adminCheck = await requireStaff(supabase, 'can_view_orders')
    if ('response' in adminCheck) {
      return adminCheck.response
    }

    const { status, tracking_number, carrier, notes } = await request.json()

    if (!status) {
      return NextResponse.json(
        { error: 'Status is required' },
        { status: 400 }
      )
    }

    const adminClient = createAdminClient()
    const updateData: Record<string, any> = {
      status,
      updated_at: new Date().toISOString(),
    }

    if (status === 'shipped') {
      updateData.shipped_at = new Date().toISOString()
    }
    if (status === 'delivered') {
      updateData.delivered_at = new Date().toISOString()
    }
    if (notes !== undefined) updateData.notes = notes
    if (tracking_number !== undefined) updateData.tracking_number = tracking_number
    if (carrier !== undefined) updateData.carrier = carrier

    const { data: order, error } = await (adminClient as any)
      .from('orders')
      .update(updateData)
      .eq('id', params.id)
      .select()
      .single()

    if (error || !order) {
      console.error('Error updating admin order:', error)
      return NextResponse.json(
        { error: 'Failed to update order' },
        { status: 500 }
      )
    }

    // If admin cancels an order whose inventory was already deducted, restore stock safely
    if (status === 'canceled') {
      const { error: restoreError } = await (adminClient as any).rpc(
        'restore_order_inventory',
        { p_order_id: params.id }
      )
      if (restoreError) {
        console.warn('Could not restore inventory on cancel (may not be deployed yet):', restoreError.message)
      }
    }

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        status: order.status,
        updatedAt: order.updated_at,
      },
    })
  } catch (error) {
    console.error('Error updating admin order:', error)
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    )
  }
}
