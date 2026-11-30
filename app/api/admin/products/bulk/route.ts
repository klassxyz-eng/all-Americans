import { NextResponse, type NextRequest } from "next/server"

import { requireAdmin } from "@/lib/admin/requireAdmin"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function POST(request: NextRequest) {
    const supabase = (await createClient()) as any
    const admin = await requireAdmin(supabase)
    if ("response" in admin) return admin.response

    const body = await request.json().catch(() => null)
    if (!body || typeof body !== "object") {
        return NextResponse.json({ error: "Invalid body" }, { status: 400 })
    }

    const action = String((body as any).action || "").trim()
    const productIds = (body as any).productIds as string[]

    if (!action || !Array.isArray(productIds) || productIds.length === 0) {
        return NextResponse.json({ error: "Action and productIds are required" }, { status: 400 })
    }

    // Use admin client to bypass RLS for admin mutations
    let adminClient: any
    try {
        adminClient = createAdminClient()
    } catch {
        adminClient = supabase
    }

    let result: any = null
    let error: any = null

    switch (action) {
        case "activate":
            ({ data: result, error } = await adminClient
                .from("products")
                .update({ is_active: true })
                .in("id", productIds))
            break

        case "deactivate":
            ({ data: result, error } = await adminClient
                .from("products")
                .update({ is_active: false })
                .in("id", productIds))
            break

        case "feature":
            ({ data: result, error } = await adminClient
                .from("products")
                .update({ is_featured: true })
                .in("id", productIds))
            break

        case "unfeature":
            ({ data: result, error } = await adminClient
                .from("products")
                .update({ is_featured: false })
                .in("id", productIds))
            break

        case "mark_new_arrival":
            ({ data: result, error } = await adminClient
                .from("products")
                .update({ is_new_arrival: true })
                .in("id", productIds))
            break

        case "unmark_new_arrival":
            ({ data: result, error } = await adminClient
                .from("products")
                .update({ is_new_arrival: false })
                .in("id", productIds))
            break

        case "mark_best_seller":
            ({ data: result, error } = await adminClient
                .from("products")
                .update({ is_best_seller: true })
                .in("id", productIds))
            break

        case "unmark_best_seller":
            ({ data: result, error } = await adminClient
                .from("products")
                .update({ is_best_seller: false })
                .in("id", productIds))
            break

        case "delete":
            // First delete related images and variants
            await adminClient.from("product_images").delete().in("product_id", productIds)
            await adminClient.from("product_variants").delete().in("product_id", productIds)
            
            // Then delete products
            ({ data: result, error } = await adminClient
                .from("products")
                .delete()
                .in("id", productIds))
            break

        case "update_category":
            const categoryValue = (body as any).categoryId
            let categoryId: string | null = null
            if (categoryValue) {
                const trimmed = String(categoryValue).trim()
                categoryId = trimmed || null
            }
            ({ data: result, error } = await adminClient
                .from("products")
                .update({ category_id: categoryId })
                .in("id", productIds))
            break

        default:
            return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ 
        success: true, 
        affected: productIds.length,
        action 
    })
}