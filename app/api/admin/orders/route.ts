import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireStaff } from '@/lib/admin/requireAdmin'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Verify staff access with can_view_orders permission
    const staffCheck = await requireStaff(supabase, 'can_view_orders')
    if ("response" in staffCheck) {
      return staffCheck.response
    }

    const { searchParams } = new URL(request.url)
    
    // Get query parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const sortBy = searchParams.get('sortBy') || 'created_at'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    // Use admin client to bypass RLS (admin needs to see all orders)
    let adminClient: any
    try {
      adminClient = createAdminClient()
    } catch {
      adminClient = supabase
    }

    // Build query
    let query = adminClient
      .from('orders')
      .select(`
        *,
        order_items (
          *
        )
      `)

    // Scope non-admin staff to their assigned branch
    if (staffCheck.profile.role !== 'admin' && staffCheck.profile.branch_id) {
      query = query.eq('branch_id', staffCheck.profile.branch_id)
    }

    // Apply filters
    if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    if (search) {
      query = query.or(`order_number.ilike.%${search}%,email.ilike.%${search}%`)
    }

    // Apply sorting
    query = query.order(sortBy, { ascending: sortOrder === 'asc' })

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data: orders, error } = await query

    if (error) {
      console.error('Error fetching orders:', error)
      return NextResponse.json(
        { error: 'Failed to fetch orders' },
        { status: 500 }
      )
    }

    // Get total count for pagination
    const { count: totalCount } = await adminClient
      .from('orders')
      .select('*', { count: 'exact', head: true })

    return NextResponse.json({
      orders: orders || [],
      pagination: {
        page,
        limit,
        total: totalCount || 0,
        pages: Math.ceil((totalCount || 0) / limit),
      },
    })
  } catch (error) {
    console.error('Error in admin orders API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Verify staff access with can_view_orders permission
    const adminCheck = await requireStaff(supabase, 'can_view_orders')
    if ("response" in adminCheck) {
      return adminCheck.response
    }

    const { orderIds, status, notes } = await request.json()

    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
      return NextResponse.json(
        { error: 'Order IDs are required' },
        { status: 400 }
      )
    }

    // Use admin client to bypass RLS
    let adminClient: any
    try {
      adminClient = createAdminClient()
    } catch {
      adminClient = supabase
    }
    
    // Create update object with proper typing
    const updateData: {
      status?: string
      updated_at?: string
      shipped_at?: string
      delivered_at?: string
      notes?: string
    } = {}

    if (status) {
      updateData.status = status
      updateData.updated_at = new Date().toISOString()

      if (status === 'shipped') {
        updateData.shipped_at = new Date().toISOString()
      }

      if (status === 'delivered') {
        updateData.delivered_at = new Date().toISOString()
      }
    }

    if (notes !== undefined) {
      updateData.notes = notes
    }

    // Update orders one by one since bulk update with .in() might have type issues
    const updatePromises = orderIds.map(async (orderId: string) => {
      const { data, error } = await adminClient
        .from('orders')
        .update(updateData)
        .eq('id', orderId)
        .select()
        .single()
      
      return { data, error }
    })

    const results = await Promise.all(updatePromises)
    const errors = results.filter(result => result.error)
    
    if (errors.length > 0) {
      console.error('Error updating orders:', errors)
      return NextResponse.json(
        { error: 'Failed to update some orders' },
        { status: 500 }
      )
    }

    const data = results.map(result => result.data).filter(Boolean)

    return NextResponse.json({
      success: true,
      updatedOrders: data,
    })
  } catch (error) {
    console.error('Error in bulk update orders API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}