import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createOrder, OrderData } from '@/lib/order-utils'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/admin/requireAdmin'
import { FALLBACK_SHIPPING_METHOD, SHIPPING_METHODS } from '@/lib/checkout-schemas'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields
    if (!body?.email || !body?.items || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const email = String(body.email)

    // Derive authenticated userId from session (never trust client-supplied userId)
    const supabase = await createClient()
    const { data: { user: authUser } } = await supabase.auth.getUser()
    const userId = authUser?.id || undefined

    const shippingAddress = body.shippingAddress
    const billingAddress = body.billingAddress

    if (!shippingAddress || !billingAddress) {
      return NextResponse.json(
        { error: 'Missing address information' },
        { status: 400 }
      )
    }

    const requestedItems = body.items
      .map((i: any) => ({
        productId: String(i.productId || ''),
        variantId: i.variantId ? String(i.variantId) : null,
        quantity: Number(i.quantity || 0),
      }))
      .filter((i: any) => i.productId && i.quantity > 0)

    if (requestedItems.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      )
    }

    // Fetch authoritative product/variant pricing from DB (prevents client tampering)
    const productIds = Array.from(new Set(requestedItems.map((i: any) => i.productId)))
    const supabaseAdmin = createAdminClient()
    const { data: products, error: productsError } = await (supabaseAdmin as any)
      .from('products')
      .select(`
        id,
        name,
        slug,
        base_price,
        is_active,
        images:product_images(url,is_primary,display_order),
        variants:product_variants(id,size,color,color_hex,price_adjustment,stock_quantity,is_active)
      `)
      .in('id', productIds)

    if (productsError) {
      console.error('Error fetching products for checkout:', productsError)
      return NextResponse.json(
        { error: 'Failed to validate cart items' },
        { status: 500 }
      )
    }

    const productById = new Map<string, any>((products || []).map((p: any) => [p.id, p]))

    const computedCartItems = requestedItems.map((item: any) => {
      const product = productById.get(item.productId)
      if (!product || product.is_active === false) {
        throw new Error('One or more items are no longer available')
      }

      const variant = item.variantId
        ? (product.variants || []).find((v: any) => v.id === item.variantId)
        : null

      if (item.variantId && (!variant || variant.is_active === false)) {
        throw new Error('One or more selected variants are no longer available')
      }

      if (variant?.stock_quantity !== null && variant?.stock_quantity !== undefined) {
        const stockQty = Number(variant.stock_quantity || 0)
        if (stockQty < item.quantity) {
          throw new Error('One or more items are out of stock')
        }
      }

      const unitPrice = Number(product.base_price || 0) + Number(variant?.price_adjustment || 0)
      const roundedUnitPrice = Math.round(unitPrice * 100) / 100

      const images = product.images || []
      const primaryImage = images.find((img: any) => img.is_primary) || images.sort((a: any, b: any) => (a.display_order || 0) - (b.display_order || 0))[0]

      const id = item.variantId ? `${item.productId}-${item.variantId}` : item.productId

      return {
        id,
        productId: item.productId,
        variantId: item.variantId || undefined,
        name: product.name,
        slug: product.slug,
        price: roundedUnitPrice,
        quantity: item.quantity,
        image: primaryImage?.url || '',
        size: variant?.size || undefined,
        color: variant?.color || undefined,
        colorHex: variant?.color_hex || undefined,
        maxQuantity: variant?.stock_quantity || 99,
      }
    })

    const subtotal = computedCartItems.reduce((sum: number, i: any) => sum + i.price * i.quantity, 0)
    const roundedSubtotal = Math.round(subtotal * 100) / 100

    // Compute authoritative shipping method and cost server-side (never trust client cost)
    const requestedShippingId = body?.shippingMethod?.id ? String(body.shippingMethod.id) : FALLBACK_SHIPPING_METHOD.id
    const matchedMethod =
      SHIPPING_METHODS.find((m) => m.id === requestedShippingId) || FALLBACK_SHIPPING_METHOD

    const resolvedShipping = {
      id: matchedMethod.id,
      name: matchedMethod.name,
      cost: matchedMethod.cost,
      estimatedDays: matchedMethod.estimatedDays,
    }

    const shippingCost = resolvedShipping.cost

    const taxRate = 0
    const taxAmount = Math.round(roundedSubtotal * taxRate * 100) / 100

    const total = Math.round((roundedSubtotal + shippingCost + taxAmount) * 100) / 100

    const orderData: OrderData = {
      email,
      userId,
      items: computedCartItems,
      shippingAddress,
      billingAddress,
      shippingMethod: resolvedShipping,
      paymentMethod: 'monime',
      subtotal: roundedSubtotal,
      shippingCost,
      taxAmount,
      discountAmount: 0,
      total,
      currency: 'SLE',
    }

    // Create the order
    const order = await createOrder(orderData)

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.order_number,
        lookupToken: order.lookup_token,
        status: order.status,
        total: order.total,
        email: order.email,
      },
    })
  } catch (error) {
    console.error('Error creating order:', error)

    const message = error instanceof Error ? error.message : 'Failed to create order'
    const lower = message.toLowerCase()
    const isClientError =
      lower.includes('out of stock') ||
      lower.includes('no longer available') ||
      lower.includes('cart') ||
      lower.includes('address')

    return NextResponse.json(
      { error: message },
      { status: isClientError ? 400 : 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const adminCheck = await requireAdmin(supabase)
    const isAdmin = !('response' in adminCheck)

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const orderNumber = searchParams.get('orderNumber')

    if (orderNumber) {
      const client = isAdmin ? createAdminClient() : supabase
      const query = (client as any)
        .from('orders')
        .select(`
          *,
          order_items (
            *
          )
        `)
        .eq('order_number', orderNumber)

      if (!isAdmin) {
        query.eq('user_id', user.id)
      }

      const { data, error } = await query.single()

      if (error || !data) {
        return NextResponse.json(
          { error: 'Order not found' },
          { status: 404 }
        )
      }

      return NextResponse.json({ order: data })
    }

    if (userId) {
      if (!isAdmin && userId !== user.id) {
        return NextResponse.json(
          { error: 'Forbidden' },
          { status: 403 }
        )
      }

      const client = isAdmin ? createAdminClient() : supabase
      const { data, error } = await (client as any)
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
        return NextResponse.json(
          { error: 'Failed to fetch orders' },
          { status: 500 }
        )
      }

      return NextResponse.json({ orders: data })
    }

    return NextResponse.json(
      { error: 'Missing userId or orderNumber parameter' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}