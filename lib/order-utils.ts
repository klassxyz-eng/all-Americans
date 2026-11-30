import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { CartItem } from '@/store/cart-store'

export interface OrderData {
  email: string
  userId?: string
  items: CartItem[]
  shippingAddress: {
    firstName: string
    lastName: string
    addressLine1: string
    addressLine2?: string
    city: string
    state: string
    postalCode: string
    country: string
    phone?: string
  }
  billingAddress: {
    firstName: string
    lastName: string
    addressLine1: string
    addressLine2?: string
    city: string
    state: string
    postalCode: string
    country: string
    phone?: string
  }
  shippingMethod: {
    id: string
    name: string
    cost: number
    estimatedDays: string
  }
  paymentMethod: string
  subtotal: number
  shippingCost: number
  taxAmount: number
  discountAmount?: number
  total: number
  currency: string
}

export const generateOrderNumber = (): string => {
  const timestamp = Date.now().toString()
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `AAB${timestamp.slice(-6)}${random}`
}

export const calculateOrderTotals = (
  items: CartItem[],
  shippingCost: number,
  taxRate: number = 0.08,
  discountAmount: number = 0
) => {
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const taxAmount = subtotal * taxRate
  const total = subtotal + shippingCost + taxAmount - discountAmount

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    total: Math.round(total * 100) / 100,
    discountAmount
  }
}

export const createOrder = async (orderData: OrderData) => {
  const supabase = createAdminClient()
  const orderNumber = generateOrderNumber()

  // Resolve each product's owning branch behind the scenes (customers never need to pick a branch)
  const productIds = Array.from(new Set(orderData.items.map((i) => i.productId)))
  const [{ data: prodBranches }, { data: defaultBranch }] = await Promise.all([
    (supabase as any)
      .from('products')
      .select('id, branch_id')
      .in('id', productIds),
    (supabase as any)
      .from('branches')
      .select('id')
      .eq('is_active', true)
      .order('is_default', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  const branchByProduct = new Map<string, string | null>(
    (prodBranches || []).map((p: any) => [p.id, p.branch_id || null])
  )
  const fallbackBranchId = defaultBranch?.id || null
  const primaryOrderBranchId =
    orderData.items.map((i) => branchByProduct.get(i.productId)).find(Boolean) ||
    fallbackBranchId

  // Create the order
  const { data: order, error: orderError } = await (supabase as any)
    .from('orders')
    .insert({
      order_number: orderNumber,
      user_id: orderData.userId || null,
      email: orderData.email,
      status: 'pending',
      subtotal: orderData.subtotal,
      shipping_cost: orderData.shippingCost,
      tax_amount: orderData.taxAmount,
      discount_amount: orderData.discountAmount || 0,
      total: orderData.total,
      currency: orderData.currency,
      shipping_address: orderData.shippingAddress,
      billing_address: orderData.billingAddress,
      shipping_method: orderData.shippingMethod.name,
      payment_method: orderData.paymentMethod,
      branch_id: primaryOrderBranchId,
      order_source: 'online',
    })
    .select()
    .single()

  if (orderError) {
    console.error('Error creating order:', orderError)
    throw new Error('Failed to create order')
  }

  // Create order items tied to each product's branch
  const orderItems = orderData.items.map(item => ({
    order_id: order.id,
    product_id: item.productId,
    variant_id: item.variantId || null,
    branch_id: branchByProduct.get(item.productId) || fallbackBranchId,
    product_name: item.name,
    quantity: item.quantity,
    unit_price: item.price,
    total_price: item.price * item.quantity,
    size: item.size || null,
    color: item.color || null,
    product_image: item.image,
  }))

  const { error: itemsError } = await (supabase as any)
    .from('order_items')
    .insert(orderItems)

  if (itemsError) {
    console.error('Error creating order items:', itemsError)
    // Rollback order creation
    await (supabase as any).from('orders').delete().eq('id', order.id)
    throw new Error('Failed to create order items')
  }

  return order
}

export const updateOrderStatus = async (
  orderId: string,
  status: string,
  paymentIntentId?: string
) => {
  const supabase = await createClient()

  const updateData: any = {
    status,
    updated_at: new Date().toISOString(),
  }

  if (paymentIntentId) {
    updateData.payment_intent_id = paymentIntentId
  }

  if (status === 'shipped') {
    updateData.shipped_at = new Date().toISOString()
  }

  if (status === 'delivered') {
    updateData.delivered_at = new Date().toISOString()
  }

  const { data, error } = await (supabase as any)
    .from('orders')
    .update(updateData)
    .eq('id', orderId)
    .select()
    .single()

  if (error) {
    console.error('Error updating order status:', error)
    throw new Error('Failed to update order status')
  }

  return data
}

export const updateOrderStatusAdmin = async (
  orderId: string,
  status: string,
  paymentIntentId?: string
) => {
  const supabase = createAdminClient()

  const updateData: any = {
    status,
    updated_at: new Date().toISOString(),
  }

  if (paymentIntentId) {
    updateData.payment_intent_id = paymentIntentId
  }

  if (status === 'shipped') {
    updateData.shipped_at = new Date().toISOString()
  }

  if (status === 'delivered') {
    updateData.delivered_at = new Date().toISOString()
  }

  const { data, error } = await (supabase as any)
    .from('orders')
    .update(updateData)
    .eq('id', orderId)
    .select()
    .single()

  if (error) {
    console.error('Error updating order status (admin):', error)
    throw new Error('Failed to update order status')
  }

  return data
}

export const getOrderById = async (orderId: string) => {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        *
      )
    `)
    .eq('id', orderId)
    .single()

  if (error) {
    console.error('Error fetching order:', error)
    return null
  }

  return data
}

export const getUserOrders = async (userId: string) => {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        *
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching user orders:', error)
    return []
  }

  return data
}