import { NextResponse, type NextRequest } from "next/server"

import { requireAdmin } from "@/lib/admin/requireAdmin"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string; variantId: string } }
) {
    const supabase = (await createClient()) as any
    const admin = await requireAdmin(supabase)
    if ("response" in admin) return admin.response

    const body = await request.json().catch(() => null)
    if (!body || typeof body !== "object") {
        return NextResponse.json({ error: "Invalid body" }, { status: 400 })
    }

    const patch: Record<string, any> = {}

    if (typeof (body as any).sku === "string") {
        patch.sku = (body as any).sku.trim() || null
    }

    if (typeof (body as any).size === "string") {
        patch.size = (body as any).size.trim() || null
    }

    if (typeof (body as any).color === "string") {
        patch.color = (body as any).color.trim() || null
    }

    if (typeof (body as any).colorHex === "string") {
        patch.color_hex = (body as any).colorHex.trim() || null
    }

    if (typeof (body as any).priceAdjustment === "number") {
        patch.price_adjustment = (body as any).priceAdjustment
    }

    if (typeof (body as any).stockQuantity === "number") {
        patch.stock_quantity = (body as any).stockQuantity
    }

    if (typeof (body as any).lowStockThreshold === "number") {
        patch.low_stock_threshold = (body as any).lowStockThreshold
    }

    if (typeof (body as any).isActive === "boolean") {
        patch.is_active = (body as any).isActive
    }

    // Use admin client to bypass RLS for admin mutations
    let adminClient: any
    try {
        adminClient = createAdminClient()
    } catch {
        adminClient = supabase
    }

    const { data, error } = await adminClient
        .from("product_variants")
        .update(patch)
        .eq("id", params.variantId)
        .eq("product_id", params.id)
        .select("id")
        .single()

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ id: data.id })
}

export async function DELETE(
    _request: NextRequest,
    { params }: { params: { id: string; variantId: string } }
) {
    const supabase = (await createClient()) as any
    const admin = await requireAdmin(supabase)
    if ("response" in admin) return admin.response

    // Use admin client to bypass RLS for admin mutations
    let adminClient: any
    try {
        adminClient = createAdminClient()
    } catch {
        adminClient = supabase
    }

    const { error } = await adminClient
        .from("product_variants")
        .delete()
        .eq("id", params.variantId)
        .eq("product_id", params.id)

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
}