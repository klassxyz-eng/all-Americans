import { NextResponse, type NextRequest } from "next/server"
import { revalidatePath } from "next/cache"

import { requireStaff } from "@/lib/admin/requireAdmin"
import { logAuditEvent } from "@/lib/admin/audit"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { slugify } from "@/lib/utils"

const DEFAULT_PAGE_SIZE = 20

function parseIntParam(value: string | null, fallback: number) {
    if (!value) return fallback
    const n = Number.parseInt(value, 10)
    return Number.isFinite(n) && n > 0 ? n : fallback
}

export async function GET(request: NextRequest) {
    try {
        const supabase = (await createClient()) as any
        const staff = await requireStaff(supabase, "can_manage_products")
        if ("response" in staff) return staff.response

        const { searchParams } = new URL(request.url)

        const page = parseIntParam(searchParams.get("page"), 1)
        const pageSize = Math.min(parseIntParam(searchParams.get("pageSize"), DEFAULT_PAGE_SIZE), 100)
        const q = (searchParams.get("q") || "").trim()
        const sort = (searchParams.get("sort") || "created_at").trim()
        const order = (searchParams.get("order") || "desc").trim().toLowerCase()
        const status = (searchParams.get("status") || "").trim().toLowerCase()
        const categoryId = (searchParams.get("categoryId") || "").trim()

        const sortMap: Record<string, string> = {
            name: "name",
            price: "base_price",
            created_at: "created_at",
        }
        const sortColumn = sortMap[sort] ?? "created_at"
        const ascending = order === "asc"

        const from = (page - 1) * pageSize
        const to = from + pageSize - 1

        // Use admin client (service role) if available, otherwise fall back to
        // the authenticated cookie-based client so RLS admin policies still apply.
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }
        
        let query = adminClient
            .from("products")
            .select(
                "id, name, slug, sku, base_price, is_active, branch_id, created_at, product_images(url, is_primary, display_order), product_variants(stock_quantity, is_active)",
                { count: "exact" }
            )

        if (staff.profile.role !== "admin" && staff.profile.branch_id) {
            query = query.eq("branch_id", staff.profile.branch_id)
        }

        if (q) {
            const safe = q.replace(/%/g, "\\%")
            query = query.or(`name.ilike.%${safe}%,sku.ilike.%${safe}%`)
        }

        if (status === "active") {
            query = query.eq("is_active", true)
        }

        if (status === "draft") {
            query = query.eq("is_active", false)
        }

        if (categoryId) {
            const { data: catRow } = await adminClient
                .from("categories")
                .select("id, slug")
                .eq("id", categoryId)
                .maybeSingle()

            const slug = String(catRow?.slug || "").toLowerCase()
            if (slug === "shop") {
                query = query.or(`category_id.eq.${categoryId},is_shop.eq.true`)
            } else if (slug === "newarrivals") {
                query = query.or(`category_id.eq.${categoryId},is_new_arrival.eq.true`)
            } else {
                query = query.eq("category_id", categoryId)
            }
        }

        const { data, error, count } = await query
            .order(sortColumn, { ascending })
            .range(from, to)

        if (error) {
            console.error("Database error in GET products:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        const items = (data ?? []).map((p: any) => {
            const images = (p.product_images ?? []) as Array<{
                url: string
                is_primary: boolean | null
                display_order: number | null
            }>
            const variants = (p.product_variants ?? []) as Array<{
                stock_quantity: number | null
                is_active: boolean | null
            }>

            const featured =
                images.find((i) => i.is_primary) ??
                images.sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))[0]

            const stock = variants
                .filter((v) => v.is_active !== false)
                .reduce((sum, v) => sum + (v.stock_quantity ?? 0), 0)

            return {
                id: p.id,
                name: p.name,
                slug: p.slug,
                sku: p.sku,
                basePrice: p.base_price,
                status: p.is_active ? "active" : "draft",
                createdAt: p.created_at,
                imageUrl: featured?.url ?? null,
                stock,
            }
        })

        return NextResponse.json({
            items,
            page,
            pageSize,
            total: count ?? 0,
        })
    } catch (err: any) {
        console.error("Unexpected error in GET products:", err)
        return NextResponse.json({ 
            error: "Failed to fetch products",
            details: err.message 
        }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    const supabase = (await createClient()) as any
    const staff = await requireStaff(supabase, "can_manage_products")
    if ("response" in staff) return staff.response

    const body = await request.json().catch(() => null)
    if (!body || typeof body !== "object") {
        return NextResponse.json({ error: "Invalid body" }, { status: 400 })
    }

    const name = String((body as any).name || "").trim()
    const basePrice = Number((body as any).basePrice ?? 0)
    let sku = String((body as any).sku || "").trim() || null
    const categoryId = String((body as any).categoryId || "").trim() || null
    
    // Additional fields
    const shortDescription = String((body as any).shortDescription || "").trim() || null
    const description = String((body as any).description || "").trim() || null
    const brand = String((body as any).brand || "").trim() || null
    const material = String((body as any).material || "").trim() || null
    const careInstructions = String((body as any).careInstructions || "").trim() || null
    
    // Status flags
    const isActive = Boolean((body as any).isActive)
    const isFeatured = Boolean((body as any).isFeatured)
    const isNewArrival = Boolean((body as any).isNewArrival)
    const isBestSeller = Boolean((body as any).isBestSeller)
    const isShop = Boolean((body as any).isShop)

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

        // Check for existing slug and make it unique if needed
        const { data: existing } = await adminClient
            .from("products")
            .select("id")
            .eq("slug", slug)
            .maybeSingle()

        if (existing?.id) {
            slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`
        }

        // Auto-generate a clean unique SKU if left blank (e.g. KL-DRS-4F9K)
        if (!sku) {
            let prefixSource = name
            if (categoryId) {
                const { data: catRow } = await adminClient
                    .from("categories")
                    .select("name, slug")
                    .eq("id", categoryId)
                    .maybeSingle()
                if (catRow?.name) prefixSource = catRow.name
            }
            const prefix =
                prefixSource
                    .replace(/[^a-zA-Z0-9]/g, "")
                    .toUpperCase()
                    .slice(0, 3) || "PRD"

            for (let attempt = 0; attempt < 5; attempt++) {
                const suffix = Math.random().toString(36).substring(2, 6).toUpperCase()
                const candidate = `KL-${prefix}-${suffix}`
                const { data: existingSku } = await adminClient
                    .from("products")
                    .select("id")
                    .eq("sku", candidate)
                    .maybeSingle()
                if (!existingSku?.id) {
                    sku = candidate
                    break
                }
            }
            if (!sku) {
                sku = `KL-${prefix}-${Date.now().toString(36).slice(-5).toUpperCase()}`
            }
        }

        // Resolve which branch owns this product
        let resolvedBranchId: string | null =
            staff.profile.role === "admin"
                ? String((body as any).branchId || "").trim() || null
                : staff.profile.branch_id

        if (!resolvedBranchId) {
            const { data: defBranch } = await adminClient
                .from("branches")
                .select("id")
                .eq("is_active", true)
                .order("is_default", { ascending: false })
                .limit(1)
                .maybeSingle()
            resolvedBranchId = defBranch?.id || null
        }

        // Insert the product with all fields
        const { data, error } = await adminClient
            .from("products")
            .insert({
                name,
                slug,
                base_price: Number.isFinite(basePrice) ? basePrice : 0,
                sku,
                category_id: categoryId,
                branch_id: resolvedBranchId,
                short_description: shortDescription,
                description,
                brand,
                material,
                care_instructions: careInstructions,
                is_active: isActive,
                is_featured: isFeatured,
                is_new_arrival: isNewArrival,
                is_best_seller: isBestSeller,
                is_shop: isShop,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            })
            .select("id")
            .single()

        if (error) {
            console.error("Database error:", error)
            
            // Provide more specific error messages
            if (error.code === '42501') {
                return NextResponse.json({ 
                    error: "Permission denied. Please ensure you have admin privileges and RLS policies are configured correctly.",
                    details: error.message
                }, { status: 403 })
            }
            
            if (error.code === '23505') {
                return NextResponse.json({ 
                    error: "A product with this slug or SKU already exists.",
                    details: error.message
                }, { status: 409 })
            }

            return NextResponse.json({ 
                error: `Database error: ${error.message}`,
                details: error.details || "No additional details available",
                code: error.code
            }, { status: 500 })
        }

        await logAuditEvent({
            actorId: staff.user.id,
            actorEmail: staff.profile.email,
            actorRole: staff.profile.role,
            branchId: resolvedBranchId,
            action: "product.created",
            entityType: "product",
            entityId: data.id,
            summary: `Created product "${name}" (NLe ${Number.isFinite(basePrice) ? basePrice.toFixed(2) : "0.00"})`,
            details: { name, sku, basePrice, branchId: resolvedBranchId },
        })

        revalidatePath("/")
        revalidatePath("/products")
        revalidatePath("/categories")

        return NextResponse.json({ id: data.id }, { status: 201 })
    } catch (err: any) {
        console.error("Unexpected error:", err)
        return NextResponse.json({ 
            error: "Unexpected error occurred",
            details: err.message 
        }, { status: 500 })
    }
}
