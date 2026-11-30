import { NextRequest, NextResponse } from 'next/server'
import { createMonimeCheckoutSession } from '@/lib/monime'
import { createAdminClient } from '@/lib/supabase/admin'

function getAppOrigin(request: NextRequest): string {
    if (process.env.NEXT_PUBLIC_APP_URL) {
        return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '')
    }
    if (process.env.NEXT_PUBLIC_SITE_URL) {
        return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
    }
    return request.nextUrl.origin
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const orderId = body?.orderId ? String(body.orderId) : ''
        const lookupToken = body?.lookupToken ? String(body.lookupToken) : ''

        if (!orderId) {
            return NextResponse.json(
                { error: 'Missing orderId' },
                { status: 400 }
            )
        }

        const supabase = createAdminClient()
        const { data: order, error: orderError } = await (supabase as any)
            .from('orders')
            .select('id,order_number,total,currency,email,status,payment_intent_id')
            .eq('id', orderId)
            .single()

        if (orderError || !order) {
            return NextResponse.json(
                { error: 'Order not found' },
                { status: 404 }
            )
        }

        const orderTotal = Number(order.total || 0)
        if (!orderTotal || orderTotal <= 0) {
            return NextResponse.json(
                { error: 'Invalid order total' },
                { status: 400 }
            )
        }

        if (String(order.status || '').toLowerCase() === 'paid') {
            return NextResponse.json(
                { error: 'Order is already paid' },
                { status: 409 }
            )
        }

        const origin = getAppOrigin(request)
        const tokenQuery = lookupToken ? `&token=${encodeURIComponent(lookupToken)}` : ''
        const successUrl = `${origin}/checkout/success?order=${encodeURIComponent(orderId)}${tokenQuery}`
        const cancelUrl = `${origin}/checkout?canceled=1`

        const session = await createMonimeCheckoutSession({
            orderId,
            orderNumber: order.order_number || undefined,
            amount: orderTotal,
            currency: String(order.currency || 'SLE').toUpperCase(),
            customerEmail: String(order.email || ''),
            successUrl,
            cancelUrl,
        })

        await (supabase as any)
            .from('orders')
            .update({ payment_intent_id: session.sessionId })
            .eq('id', orderId)

        return NextResponse.json({
            sessionId: session.sessionId,
            redirectUrl: session.redirectUrl,
        })
    } catch (error) {
        console.error('Error creating Monime checkout session:', error)

        const message =
            error instanceof Error
                ? error.message
                : 'Failed to initialize Monime payment'

        return NextResponse.json({ error: message }, { status: 500 })
    }
}
