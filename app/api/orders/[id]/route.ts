import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/admin/requireAdmin'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    const { id } = params
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    const adminClient = createAdminClient()
    const { data: order, error } = await (adminClient as any)
      .from('orders')
      .select(`
        *,
        order_items (
          *
        )
      `)
      .eq('id', id)
      .single()

    if (error || !order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    // Case 1: Guest or checkout confirmation lookup via cryptographic lookup_token
    if (token && order.lookup_token && token === order.lookup_token) {
      return NextResponse.json({ order })
    }

    // Case 2: Authenticated user who owns this order, or an admin
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      if (order.user_id && order.user_id === user.id) {
        return NextResponse.json({ order })
      }
      const adminCheck = await requireAdmin(supabase)
      if (!('response' in adminCheck)) {
        return NextResponse.json({ order })
      }
    }

    return NextResponse.json(
      { error: 'Order not found' },
      { status: 404 }
    )
  } catch (error) {
    console.error('Error fetching order:', error)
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
    const adminCheck = await requireAdmin(supabase)
    if ('response' in adminCheck) {
      return adminCheck.response
    }

    const { id } = params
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
      .eq('id', id)
      .select()
      .single()

    if (error || !order) {
      return NextResponse.json(
        { error: 'Failed to update order' },
        { status: 500 }
      )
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
    console.error('Error updating order:', error)
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    )
  }
}