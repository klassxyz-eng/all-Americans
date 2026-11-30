import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { verifyMonimeWebhookSignature } from '@/lib/monime'
import { updateOrderStatusAdmin } from '@/lib/order-utils'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
    try {
        const rawBody = await request.text()
        const headersList = await headers()
        const signature =
            headersList.get('monime-signature') ||
            headersList.get('x-monime-signature')

        const isValid = verifyMonimeWebhookSignature(rawBody, signature)
        if (!isValid) {
            return NextResponse.json(
                { error: 'Invalid Monime webhook signature' },
                { status: 400 }
            )
        }

        const event = JSON.parse(rawBody)
        const eventType = String(event?.event || event?.type || '').toLowerCase()
        const payload = event?.data?.object || event?.data || event?.result || {}
        const orderId = payload?.metadata?.orderId
            ? String(payload.metadata.orderId)
            : ''
        const sessionId = payload?.id ? String(payload.id) : undefined

        if (!orderId) {
            console.warn('Monime webhook received without orderId metadata:', eventType)
            return NextResponse.json({ received: true })
        }

        switch (eventType) {
            case 'checkout_session.completed':
            case 'payment.completed':
            case 'payment.succeeded': {
                await updateOrderStatusAdmin(orderId, 'paid', sessionId)
                const supabaseAdmin = createAdminClient()
                const { data: deducted, error: stockError } = await (
                    supabaseAdmin as any
                ).rpc('decrement_order_inventory', { p_order_id: orderId })

                if (stockError) {
                    console.error(
                        `Failed to decrement inventory for order ${orderId}:`,
                        stockError
                    )
                } else {
                    console.log(
                        `Order ${orderId} marked as paid via Monime (inventory deducted: ${deducted})`
                    )
                }
                break
            }

            case 'checkout_session.failed':
            case 'payment.failed': {
                await updateOrderStatusAdmin(orderId, 'payment_failed', sessionId)
                console.log(`Order ${orderId} payment failed via Monime`)
                break
            }

            case 'checkout_session.expired':
            case 'checkout_session.canceled':
            case 'checkout_session.cancelled': {
                await updateOrderStatusAdmin(orderId, 'canceled', sessionId)
                const supabaseAdmin = createAdminClient()
                const { error: restoreError } = await (supabaseAdmin as any).rpc(
                    'restore_order_inventory',
                    { p_order_id: orderId }
                )
                if (restoreError) {
                    console.error(
                        `Failed to restore inventory for order ${orderId}:`,
                        restoreError
                    )
                }
                console.log(`Order ${orderId} canceled via Monime`)
                break
            }

            default:
                console.log(`Unhandled Monime webhook event: ${eventType}`)
        }

        return NextResponse.json({ received: true })
    } catch (error) {
        console.error('Monime webhook error:', error)
        return NextResponse.json(
            { error: 'Webhook handler failed' },
            { status: 400 }
        )
    }
}
