import { NextResponse, type NextRequest } from "next/server"

import { requireAdmin } from "@/lib/admin/requireAdmin"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET(
    _request: NextRequest,
    { params }: { params: { id: string } }
) {
    const supabase = (await createClient()) as any
    const admin = await requireAdmin(supabase)
    if ("response" in admin) return admin.response

    try {
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }

        // Get current product's created_at timestamp for ordering
        const { data: currentProduct, error: currentError } = await adminClient
            .from("products")
            .select("created_at, name")
            .eq("id", params.id)
            .single()

        if (currentError || !currentProduct) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 })
        }

        // Get previous product (older)
        const { data: previousProduct } = await adminClient
            .from("products")
            .select("id, name")
            .lt("created_at", currentProduct.created_at)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle()

        // Get next product (newer)
        const { data: nextProduct } = await adminClient
            .from("products")
            .select("id, name")
            .gt("created_at", currentProduct.created_at)
            .order("created_at", { ascending: true })
            .limit(1)
            .maybeSingle()

        return NextResponse.json({
            current: {
                id: params.id,
                name: currentProduct.name
            },
            previous: previousProduct ? {
                id: previousProduct.id,
                name: previousProduct.name
            } : null,
            next: nextProduct ? {
                id: nextProduct.id,
                name: nextProduct.name
            } : null
        })

    } catch (error: any) {
        console.error("Navigation error:", error)
        return NextResponse.json(
            { error: "Failed to get navigation data" },
            { status: 500 }
        )
    }
}