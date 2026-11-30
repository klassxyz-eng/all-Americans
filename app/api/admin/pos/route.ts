import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireStaff } from "@/lib/admin/requireAdmin"
import { logAuditEvent } from "@/lib/admin/audit"
import { generateOrderNumber } from "@/lib/utils"

export async function POST(request: NextRequest) {
    const supabase = await createClient()
    const auth = await requireStaff(supabase, "can_record_sales")
    if ("response" in auth) return auth.response

    try {
        const body = await request.json()
        const isAdmin = auth.profile.role === "admin"
        const branchId = isAdmin
            ? String(body?.branchId || auth.profile.branch_id || "")
            : String(auth.profile.branch_id || "")

        const items = Array.isArray(body?.items) ? body.items : []
        const paymentMethod = String(body?.paymentMethod || "cash")
        const customerName = String(body?.customerName || "Walk-in Customer").trim()
        const customerEmail =
            String(body?.customerEmail || "").trim().toLowerCase() || "walkin@allamericanboutique.com"
        const customerPhone = String(body?.customerPhone || "").trim()
        const note = body?.note ? String(body.note).trim() : null

        if (!branchId) {
            return NextResponse.json(
                { error: "Branch is required to record an in-store sale" },
                { status: 400 }
            )
        }

        if (items.length === 0) {
            return NextResponse.json(
                { error: "Add at least one item to complete a sale" },
                { status: 400 }
            )
        }

        const supabaseAdmin = createAdminClient()

        // Validate branch inventory & authoritative prices
        const variantIds = items.map((i: any) => String(i.variantId))
        const { data: invRows, error: invErr } = await (supabaseAdmin as any)
            .from("branch_inventory")
            .select(`
                id, branch_id, product_id, variant_id, quantity,
                product:products(id, name, base_price, images:product_images(url, is_primary)),
                variant:product_variants(id, size, color, price_adjustment)
            `)
            .eq("branch_id", branchId)
            .in("variant_id", variantIds)

        if (invErr) {
            return NextResponse.json({ error: invErr.message }, { status: 500 })
        }

        const invByVariant = new Map((invRows || []).map((r: any) => [r.variant_id, r]))

        const preparedItems: Array<{
            product_id: string
            variant_id: string
            branch_id: string
            product_name: string
            product_image: string
            size: string | null
            color: string | null
            quantity: number
            unit_price: number
            total_price: number
            beforeQty: number
            afterQty: number
        }> = []

        for (const reqItem of items) {
            const vId = String(reqItem.variantId || "")
            const qty = Math.floor(Number(reqItem.quantity || 0))
            if (!vId || qty <= 0) {
                return NextResponse.json({ error: "Invalid item or quantity" }, { status: 400 })
            }

            const inv = invByVariant.get(vId) as any
            if (!inv) {
                return NextResponse.json(
                    { error: "One of the selected items is not stocked in this branch" },
                    { status: 400 }
                )
            }

            if (Number(inv.quantity) < qty) {
                return NextResponse.json(
                    {
                        error: `Not enough stock for ${inv.product?.name || "item"} (${inv.variant?.size || ""} ${inv.variant?.color || ""}). Available: ${inv.quantity}`,
                    },
                    { status: 400 }
                )
            }

            const unitPrice =
                Math.round(
                    (Number(inv.product?.base_price || 0) +
                        Number(inv.variant?.price_adjustment || 0)) *
                        100
                ) / 100
            const totalPrice = Math.round(unitPrice * qty * 100) / 100
            const imgs = inv.product?.images || []
            const primaryImg = imgs.find((im: any) => im.is_primary)?.url || imgs[0]?.url || ""

            preparedItems.push({
                product_id: inv.product_id,
                variant_id: inv.variant_id,
                branch_id: branchId,
                product_name: inv.product?.name || "Product",
                product_image: primaryImg,
                size: inv.variant?.size || null,
                color: inv.variant?.color || null,
                quantity: qty,
                unit_price: unitPrice,
                total_price: totalPrice,
                beforeQty: Number(inv.quantity),
                afterQty: Number(inv.quantity) - qty,
            })
        }

        const subtotal =
            Math.round(preparedItems.reduce((sum, i) => sum + i.total_price, 0) * 100) / 100
        const orderNumber = generateOrderNumber()

        const addressPayload = {
            firstName: customerName,
            lastName: "",
            addressLine1: "In-Store Purchase",
            city: "Freetown",
            state: "Western Area Urban",
            country: "Sierra Leone",
            phone: customerPhone,
        }

        const { data: order, error: orderErr } = await (supabaseAdmin as any)
            .from("orders")
            .insert({
                order_number: orderNumber,
                email: customerEmail,
                status: "paid",
                subtotal,
                shipping_cost: 0,
                tax_amount: 0,
                discount_amount: 0,
                total: subtotal,
                currency: "SLE",
                shipping_method: "In-Store Walk-in Sale",
                shipping_address: addressPayload,
                billing_address: addressPayload,
                payment_method: paymentMethod,
                notes: note,
                branch_id: branchId,
                order_source: "in_store",
                created_by: auth.user.id,
                inventory_deducted_at: new Date().toISOString(),
            })
            .select("*")
            .single()

        if (orderErr || !order) {
            return NextResponse.json(
                { error: orderErr?.message || "Failed to record order" },
                { status: 500 }
            )
        }

        // Insert order items
        await (supabaseAdmin as any).from("order_items").insert(
            preparedItems.map((pi) => ({
                order_id: order.id,
                product_id: pi.product_id,
                variant_id: pi.variant_id,
                branch_id: pi.branch_id,
                product_name: pi.product_name,
                product_image: pi.product_image,
                size: pi.size,
                color: pi.color,
                quantity: pi.quantity,
                unit_price: pi.unit_price,
                total_price: pi.total_price,
            }))
        )

        // Deduct branch inventory & log inventory_movements
        for (const pi of preparedItems) {
            await (supabaseAdmin as any)
                .from("branch_inventory")
                .update({ quantity: pi.afterQty })
                .eq("branch_id", branchId)
                .eq("variant_id", pi.variant_id)

            await (supabaseAdmin as any).from("inventory_movements").insert({
                branch_id: branchId,
                product_id: pi.product_id,
                variant_id: pi.variant_id,
                movement_type: "sale",
                quantity_change: -pi.quantity,
                quantity_before: pi.beforeQty,
                quantity_after: pi.afterQty,
                order_id: order.id,
                note: `Walk-in sale (${paymentMethod}) — ${orderNumber}`,
                created_by: auth.user.id,
            })
        }

        await logAuditEvent({
            actorId: auth.user.id,
            actorEmail: auth.profile.email,
            actorRole: auth.profile.role,
            branchId,
            action: "pos.sale_created",
            entityType: "order",
            entityId: order.id,
            summary: `Recorded walk-in sale ${orderNumber} for NLe ${subtotal.toFixed(2)} (${paymentMethod})`,
            details: {
                orderNumber,
                customerName,
                paymentMethod,
                total: subtotal,
                itemCount: preparedItems.reduce((s, i) => s + i.quantity, 0),
            },
        })

        return NextResponse.json({ success: true, order }, { status: 201 })
    } catch (error: any) {
        return NextResponse.json(
            { error: error?.message || "Failed to record walk-in sale" },
            { status: 500 }
        )
    }
}
