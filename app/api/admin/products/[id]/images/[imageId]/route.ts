import { NextResponse, type NextRequest } from "next/server"

import { requireAdmin } from "@/lib/admin/requireAdmin"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string; imageId: string } }
) {
    const supabase = (await createClient()) as any
    const admin = await requireAdmin(supabase)
    if ("response" in admin) return admin.response

    const body = await request.json().catch(() => null)
    if (!body || typeof body !== "object") {
        return NextResponse.json({ error: "Invalid body" }, { status: 400 })
    }

    const patch: Record<string, any> = {}

    if (typeof (body as any).url === "string") {
        const url = (body as any).url.trim()
        if (!url) {
            return NextResponse.json({ error: "URL is required" }, { status: 400 })
        }
        patch.url = url
    }

    if (typeof (body as any).altText === "string") {
        patch.alt_text = (body as any).altText.trim() || null
    }

    if (typeof (body as any).displayOrder === "number") {
        patch.display_order = (body as any).displayOrder
    }

    if (typeof (body as any).isPrimary === "boolean") {
        const isPrimary = (body as any).isPrimary
        patch.is_primary = isPrimary
    }

    // Use admin client to bypass RLS (same pattern as POST route)
    let adminClient: any
    try {
        adminClient = createAdminClient()
    } catch {
        adminClient = supabase
    }

    // If setting as primary, unset other primary images first
    if (patch.is_primary) {
        await adminClient
            .from("product_images")
            .update({ is_primary: false })
            .eq("product_id", params.id)
            .neq("id", params.imageId)
    }

    const { data, error } = await adminClient
        .from("product_images")
        .update(patch)
        .eq("id", params.imageId)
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
    { params }: { params: { id: string; imageId: string } }
) {
    const supabase = (await createClient()) as any
    const admin = await requireAdmin(supabase)
    if ("response" in admin) return admin.response

    // Use admin client to bypass RLS (same pattern as POST route)
    let adminClient: any
    try {
        adminClient = createAdminClient()
    } catch {
        adminClient = supabase
    }

    const { error } = await adminClient
        .from("product_images")
        .delete()
        .eq("id", params.imageId)
        .eq("product_id", params.id)

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
}