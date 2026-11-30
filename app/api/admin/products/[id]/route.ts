import { NextResponse, type NextRequest } from "next/server"
import { revalidatePath } from "next/cache"

import { requireStaff } from "@/lib/admin/requireAdmin"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { slugify } from "@/lib/utils"

export async function GET(
    _request: NextRequest,
    { params }: { params: { id: string } }
) {
    const supabase = (await createClient()) as any
    const admin = await requireStaff(supabase, "can_manage_products")
    if ("response" in admin) return admin.response

    try {
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }
        
        const { data, error } = await adminClient
            .from("products")
            .select(
                "id, name, slug, sku, description, short_description, base_price, compare_at_price, category_id, brand, material, care_instructions, is_active, is_featured, is_new_arrival, is_best_seller, is_shop, created_at, updated_at, product_images(id, url, alt_text, display_order, is_primary), product_variants(id, sku, size, color, color_hex, price_adjustment, stock_quantity, is_active, low_stock_threshold)"
            )
            .eq("id", params.id)
            .single()

        if (error) {
            console.error("Database error in GET product:", error)
            return NextResponse.json({ error: "Product not found" }, { status: 404 })
        }

        return NextResponse.json({ product: data })
    } catch (err: any) {
        console.error("Unexpected error in GET product:", err)
        return NextResponse.json({ 
            error: "Failed to fetch product",
            details: err.message 
        }, { status: 500 })
    }
}

export async function PUT(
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

    if ((body as any).basePrice != null) {
        const basePrice = Number((body as any).basePrice)
        if (!Number.isFinite(basePrice)) {
            return NextResponse.json({ error: "Invalid basePrice" }, { status: 400 })
        }
        patch.base_price = basePrice
    }

    if (typeof (body as any).sku === "string") {
        patch.sku = (body as any).sku.trim() || null
    }

    if (typeof (body as any).description === "string") {
        patch.description = (body as any).description
    }

    if (typeof (body as any).shortDescription === "string") {
        patch.short_description = (body as any).shortDescription
    }

    if (typeof (body as any).brand === "string") {
        patch.brand = (body as any).brand.trim() || null
    }

    if (typeof (body as any).material === "string") {
        patch.material = (body as any).material.trim() || null
    }

    if (typeof (body as any).careInstructions === "string") {
        patch.care_instructions = (body as any).careInstructions
    }

    if (typeof (body as any).isActive === "boolean") {
        patch.is_active = (body as any).isActive
    }

    if (typeof (body as any).isFeatured === "boolean") {
        patch.is_featured = (body as any).isFeatured
    }

    if (typeof (body as any).isNewArrival === "boolean") {
        patch.is_new_arrival = (body as any).isNewArrival
    }

    if (typeof (body as any).isBestSeller === "boolean") {
        patch.is_best_seller = (body as any).isBestSeller
    }

    if (typeof (body as any).isShop === "boolean") {
        patch.is_shop = (body as any).isShop
    }

    if (typeof (body as any).categoryId === "string") {
        patch.category_id = (body as any).categoryId.trim() || null
    }

    try {
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }
        
        const { data, error } = await adminClient
            .from("products")
            .update(patch)
            .eq("id", params.id)
            .select("id")
            .single()

        if (error) {
            console.error("Database error in PUT product:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        revalidatePath("/")
        revalidatePath("/products")
        revalidatePath("/products/[slug]", "page")

        return NextResponse.json({ id: data.id })
    } catch (err: any) {
        console.error("Unexpected error in PUT product:", err)
        return NextResponse.json({ 
            error: "Failed to update product",
            details: err.message 
        }, { status: 500 })
    }
}

export async function DELETE(
    _request: NextRequest,
    { params }: { params: { id: string } }
) {
    const supabase = (await createClient()) as any
    const admin = await requireStaff(supabase, "can_manage_products")
    if ("response" in admin) return admin.response

    try {
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }

        // Delete related images first
        const { error: imagesError } = await adminClient
            .from("product_images")
            .delete()
            .eq("product_id", params.id)

        if (imagesError) {
            console.error("Error deleting product images:", imagesError)
            return NextResponse.json({ error: imagesError.message }, { status: 500 })
        }

        // Delete related variants
        const { error: variantsError } = await adminClient
            .from("product_variants")
            .delete()
            .eq("product_id", params.id)

        if (variantsError) {
            console.error("Error deleting product variants:", variantsError)
            return NextResponse.json({ error: variantsError.message }, { status: 500 })
        }

        // Delete the product
        const { error } = await adminClient
            .from("products")
            .delete()
            .eq("id", params.id)

        if (error) {
            console.error("Error deleting product:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        revalidatePath("/")
        revalidatePath("/products")
        revalidatePath("/products/[slug]", "page")

        return NextResponse.json({ ok: true })
    } catch (err: any) {
        console.error("Unexpected error in DELETE product:", err)
        return NextResponse.json({ 
            error: "Failed to delete product",
            details: err.message 
        }, { status: 500 })
    }
}
