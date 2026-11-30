import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const orderId = searchParams.get("orderId")
        const trackingNumber = searchParams.get("tracking")

        if (!orderId && !trackingNumber) {
            return NextResponse.json(
                { error: "Order ID or tracking number is required" },
                { status: 400 }
            )
        }

        const supabase = await createClient()
        let query = (supabase as any)
            .from("orders")
            .select("id, order_number, status, carrier, tracking_number, shipping_method, estimated_delivery_date, shipped_at, delivered_at")

        if (orderId) {
            query = query.eq("id", orderId)
        } else if (trackingNumber) {
            query = query.eq("tracking_number", trackingNumber)
        }

        const { data: order, error } = await query.single()

        if (error || !order) {
            return NextResponse.json(
                { error: "Order delivery details not found" },
                { status: 404 }
            )
        }

        return NextResponse.json({
            tracking: {
                orderNumber: order.order_number,
                status: order.status,
                carrier: order.carrier || "Local Delivery",
                trackingNumber: order.tracking_number || null,
                shippingMethod: order.shipping_method || null,
                estimatedDeliveryDate: order.estimated_delivery_date || null,
                shippedAt: order.shipped_at || null,
                deliveredAt: order.delivered_at || null,
            },
        })
    } catch (error: any) {
        console.error("API error fetching delivery status:", error)
        return NextResponse.json(
            { error: error.message || "Failed to fetch delivery details" },
            { status: 500 }
        )
    }
}
