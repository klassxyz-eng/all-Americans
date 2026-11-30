import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireStaff } from "@/lib/admin/requireAdmin"

export async function GET(request: NextRequest) {
    const supabase = await createClient()
    const auth = await requireStaff(supabase)
    if ("response" in auth) return auth.response

    const { searchParams } = new URL(request.url)
    const requestedBranchId = searchParams.get("branchId")
    const isAdmin = auth.profile.role === "admin"

    // Non-admin staff can only view their own assigned branch
    const effectiveBranchId = isAdmin
        ? requestedBranchId && requestedBranchId !== "all"
            ? requestedBranchId
            : null
        : auth.profile.branch_id

    const supabaseAdmin = createAdminClient()

    let invQuery = (supabaseAdmin as any)
        .from("branch_inventory")
        .select(`
            id, branch_id, product_id, variant_id, quantity, low_stock_threshold, updated_at,
            branch:branches(id, name, code),
            product:products(id, name, slug, base_price, sku, branch_id),
            variant:product_variants(id, size, color, sku, price_adjustment, stock_quantity)
        `)
        .order("updated_at", { ascending: false })

    let movQuery = (supabaseAdmin as any)
        .from("inventory_movements")
        .select(`
            id, branch_id, product_id, variant_id, movement_type,
            quantity_change, quantity_before, quantity_after,
            related_branch_id, order_id, note, created_by, created_at,
            branch:branches!inventory_movements_branch_id_fkey(id, name, code),
            related_branch:branches!inventory_movements_related_branch_id_fkey(id, name, code),
            product:products(id, name),
            variant:product_variants(id, size, color)
        `)
        .order("created_at", { ascending: false })
        .limit(150)

    if (effectiveBranchId) {
        invQuery = invQuery.eq("branch_id", effectiveBranchId)
        movQuery = movQuery.eq("branch_id", effectiveBranchId)
    }

    let productsQuery = (supabaseAdmin as any)
        .from("products")
        .select(`
            id, name, slug, base_price, sku, branch_id, is_active,
            variants:product_variants(id, size, color, sku, price_adjustment, stock_quantity)
        `)
        .eq("is_active", true)
        .order("name", { ascending: true })

    if (effectiveBranchId && !isAdmin) {
        // Show products owned by their branch or unassigned products
        productsQuery = productsQuery.or(`branch_id.eq.${effectiveBranchId},branch_id.is.null`)
    }

    const [
        { data: inventory, error: invError },
        { data: movements, error: movError },
        { data: products },
        { data: branches },
    ] = await Promise.all([
        invQuery,
        movQuery,
        productsQuery,
        (supabaseAdmin as any)
            .from("branches")
            .select("id, name, code, is_default, is_active")
            .eq("is_active", true)
            .order("is_default", { ascending: false }),
    ])

    if (invError) {
        return NextResponse.json({ error: invError.message }, { status: 500 })
    }
    if (movError) {
        return NextResponse.json({ error: movError.message }, { status: 500 })
    }

    return NextResponse.json({
        inventory: inventory || [],
        movements: movements || [],
        products: products || [],
        branches: branches || [],
        staffBranchId: auth.profile.branch_id,
        isAdmin,
    })
}
