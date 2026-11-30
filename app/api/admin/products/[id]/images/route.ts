import { NextResponse, type NextRequest } from "next/server"

import { requireStaff } from "@/lib/admin/requireAdmin"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET(
    _request: NextRequest,
    { params }: { params: { id: string } }
) {
    const supabase = (await createClient()) as any
    const admin = await requireStaff(supabase, "can_manage_products")
    if ("response" in admin) return admin.response

    const { data, error } = await supabase
        .from("product_images")
        .select("id, url, alt_text, display_order, is_primary")
        .eq("product_id", params.id)
        .order("display_order", { ascending: true })

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ images: data || [] })
}

export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const supabase = (await createClient()) as any
    const admin = await requireStaff(supabase, "can_manage_products")
    if ("response" in admin) return admin.response

    const body = await request.json().catch(() => null)
    if (!body || typeof body !== "object") {
        return NextResponse.json({ error: "Invalid body" }, { status: 400 })
    }

    const url = String((body as any).url || "").trim()
    const altText = String((body as any).altText || "").trim() || null
    const displayOrder = Number((body as any).displayOrder ?? 0)
    const isPrimary = Boolean((body as any).isPrimary)

    if (!url) {
        return NextResponse.json({ error: "URL is required" }, { status: 400 })
    }

    let adminClient: any
    try {
        adminClient = createAdminClient()
    } catch {
        adminClient = supabase
    }

    // If this is set as primary, unset other primary images
    if (isPrimary) {
        await adminClient
            .from("product_images")
            .update({ is_primary: false })
            .eq("product_id", params.id)
    }

    const { data, error } = await adminClient
        .from("product_images")
        .insert({
            product_id: params.id,
            url,
            alt_text: altText,
            display_order: displayOrder,
            is_primary: isPrimary,
        })
        .select("id")
        .single()

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ id: data.id }, { status: 201 })
}