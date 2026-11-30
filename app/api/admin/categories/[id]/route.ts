import { NextResponse, type NextRequest } from "next/server"

import { requireAdmin } from "@/lib/admin/requireAdmin"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { slugify } from "@/lib/utils"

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
        
        const { data, error } = await adminClient
            .from("categories")
            .select("id, name, slug, description, parent_id, display_order, is_active, image_url, created_at, updated_at")
            .eq("id", params.id)
            .single()

        if (error) {
            console.error("Database error in GET category:", error)
            return NextResponse.json({ error: "Category not found" }, { status: 404 })
        }

        return NextResponse.json({ category: data })
    } catch (err: any) {
        console.error("Unexpected error in GET category:", err)
        return NextResponse.json({ 
            error: "Failed to fetch category",
            details: err.message 
        }, { status: 500 })
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const supabase = (await createClient()) as any
    const admin = await requireAdmin(supabase)
    if ("response" in admin) return admin.response

    const body = await request.json().catch(() => null)
    if (!body || typeof body !== "object") {
        return NextResponse.json({ error: "Invalid body" }, { status: 400 })
    }

    const patch: Record<string, any> = {}

    if (typeof (body as any).name === "string") {
        const name = (body as any).name.trim()
        if (!name) {
            return NextResponse.json({ error: "Name is required" }, { status: 400 })
        }
        patch.name = name
    }

    if (typeof (body as any).slug === "string") {
        const slug = (body as any).slug.trim()
        patch.slug = slug ? slugify(slug) : undefined
    }

    if (typeof (body as any).description === "string") {
        patch.description = (body as any).description.trim() || null
    }

    if (typeof (body as any).parentId === "string") {
        patch.parent_id = (body as any).parentId.trim() || null
    }

    if ((body as any).displayOrder != null) {
        const displayOrder = Number((body as any).displayOrder)
        if (Number.isFinite(displayOrder)) {
            patch.display_order = displayOrder
        }
    }

    if (typeof (body as any).isActive === "boolean") {
        patch.is_active = (body as any).isActive
    }

    if (typeof (body as any).imageUrl === "string") {
        patch.image_url = (body as any).imageUrl.trim() || null
    }

    patch.updated_at = new Date().toISOString()

    try {
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }
        
        const { data, error } = await adminClient
            .from("categories")
            .update(patch)
            .eq("id", params.id)
            .select("id")
            .single()

        if (error) {
            console.error("Database error in PUT category:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ id: data.id })
    } catch (err: any) {
        console.error("Unexpected error in PUT category:", err)
        return NextResponse.json({ 
            error: "Failed to update category",
            details: err.message 
        }, { status: 500 })
    }
}

export async function DELETE(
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

        // Check if category has products
        const { data: products, error: productsError } = await adminClient
            .from("products")
            .select("id")
            .eq("category_id", params.id)
            .limit(1)

        if (productsError) {
            return NextResponse.json({ error: productsError.message }, { status: 500 })
        }

        if (products && products.length > 0) {
            return NextResponse.json(
                { error: "Cannot delete category that contains products. Please move or delete the products first." },
                { status: 400 }
            )
        }

        // Check if category has subcategories
        const { data: subcategories, error: subcategoriesError } = await adminClient
            .from("categories")
            .select("id")
            .eq("parent_id", params.id)
            .limit(1)

        if (subcategoriesError) {
            return NextResponse.json({ error: subcategoriesError.message }, { status: 500 })
        }

        if (subcategories && subcategories.length > 0) {
            return NextResponse.json(
                { error: "Cannot delete category that has subcategories. Please delete the subcategories first." },
                { status: 400 }
            )
        }

        // Delete the category
        const { error } = await adminClient
            .from("categories")
            .delete()
            .eq("id", params.id)

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ ok: true })
    } catch (err: any) {
        console.error("Unexpected error in DELETE category:", err)
        return NextResponse.json({ 
            error: "Failed to delete category",
            details: err.message 
        }, { status: 500 })
    }
}