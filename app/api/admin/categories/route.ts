import { NextResponse, type NextRequest } from "next/server"
import { revalidatePath } from "next/cache"

import { requireAdmin } from "@/lib/admin/requireAdmin"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { slugify } from "@/lib/utils"

export async function GET(request: NextRequest) {
    try {
        const supabase = (await createClient()) as any
        const admin = await requireAdmin(supabase)
        if ("response" in admin) return admin.response

        const { searchParams } = new URL(request.url)
        const includeInactive = searchParams.get("includeInactive") === "true"

        // Use admin client (service role) if available, otherwise fall back to
        // the authenticated cookie-based client so RLS admin policies still apply.
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }
        
        let query = adminClient
            .from("categories")
            .select("id, name, slug, description, parent_id, display_order, is_active, image_url, created_at, updated_at")
            .order("display_order", { ascending: true })
            .order("name", { ascending: true })

        if (!includeInactive) {
            query = query.eq("is_active", true)
        }

        const [{ data, error }, { data: productsData }] = await Promise.all([
            query,
            adminClient
                .from("products")
                .select("id, category_id, is_active, is_shop, is_new_arrival"),
        ])

        if (error) {
            console.error("Database error in GET categories:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        const allProducts = (productsData || []) as Array<{
            id: string
            category_id: string | null
            is_active: boolean | null
            is_shop: boolean | null
            is_new_arrival: boolean | null
        }>

        const categoriesWithCounts = (data || []).map((cat: any) => {
            const slug = String(cat.slug || "").toLowerCase()
            const matching = allProducts.filter((p) => {
                if (slug === "shop") return p.category_id === cat.id || p.is_shop === true
                if (slug === "newarrivals") return p.category_id === cat.id || p.is_new_arrival === true
                return p.category_id === cat.id
            })
            return {
                ...cat,
                product_count: matching.length,
                active_product_count: matching.filter((p) => p.is_active !== false).length,
            }
        })

        return NextResponse.json({ categories: categoriesWithCounts })
    } catch (err: any) {
        console.error("Unexpected error in GET categories:", err)
        return NextResponse.json({ 
            error: "Failed to fetch categories",
            details: err.message 
        }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    const supabase = (await createClient()) as any
    const admin = await requireAdmin(supabase)
    if ("response" in admin) return admin.response

    const body = await request.json().catch(() => null)
    if (!body || typeof body !== "object") {
        return NextResponse.json({ error: "Invalid body" }, { status: 400 })
    }

    const name = String((body as any).name || "").trim()
    const description = String((body as any).description || "").trim() || null
    const parentId = String((body as any).parentId || "").trim() || null
    const displayOrder = Number((body as any).displayOrder ?? 0)
    const isActive = Boolean((body as any).isActive ?? true)
    const imageUrl = String((body as any).imageUrl || "").trim() || null

    if (!name) {
        return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    let slug = String((body as any).slug || "").trim()
    if (!slug) slug = slugify(name)

    try {
        // Use admin client (service role) if available, otherwise fall back to
        // the authenticated cookie-based client so RLS admin policies still apply.
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }

        // Check for duplicate slug
        const { data: existing } = await adminClient
            .from("categories")
            .select("id")
            .eq("slug", slug)
            .maybeSingle()

        if (existing?.id) {
            slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`
        }

        const { data, error } = await adminClient
            .from("categories")
            .insert({
                name,
                slug,
                description,
                parent_id: parentId,
                display_order: displayOrder,
                is_active: isActive,
                image_url: imageUrl,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            })
            .select("id")
            .single()

        if (error) {
            console.error("Database error in POST category:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        revalidatePath("/")
        revalidatePath("/categories")
        revalidatePath("/products")

        return NextResponse.json({ id: data.id }, { status: 201 })
    } catch (err: any) {
        console.error("Unexpected error in POST category:", err)
        return NextResponse.json({ 
            error: "Failed to create category",
            details: err.message 
        }, { status: 500 })
    }
}