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
        .from("product_variants")
        .select("id, sku, size, color, color_hex, price_adjustment, stock_quantity, is_active, low_stock_threshold")
        .eq("product_id", params.id)
        .order("size", { ascending: true })
        .order("color", { ascending: true })

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ variants: data || [] })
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

    const rawVariants = Array.isArray((body as any).variants)
        ? (body as any).variants
        : null

    const variants = rawVariants
        ? rawVariants
              .filter((variant: any) => variant && typeof variant === "object")
              .map((variant: any) => ({
                  sku: String(variant.sku || "").trim() || null,
                  size: String(variant.size || "").trim() || null,
                  color: String(variant.color || "").trim() || null,
                  colorHex: String(variant.colorHex || "").trim() || null,
                  priceAdjustment: Number(variant.priceAdjustment ?? 0),
                  stockQuantity: Number(variant.stockQuantity ?? 0),
                  lowStockThreshold: Number(variant.lowStockThreshold ?? 5),
                  isActive: Boolean(variant.isActive ?? true),
              }))
        : null

    const singleVariant = variants
        ? null
        : {
              sku: String((body as any).sku || "").trim() || null,
              size: String((body as any).size || "").trim() || null,
              color: String((body as any).color || "").trim() || null,
              colorHex: String((body as any).colorHex || "").trim() || null,
              priceAdjustment: Number((body as any).priceAdjustment ?? 0),
              stockQuantity: Number((body as any).stockQuantity ?? 0),
              lowStockThreshold: Number((body as any).lowStockThreshold ?? 5),
              isActive: Boolean((body as any).isActive ?? true),
          }

    const payload = variants ?? [singleVariant]

    if (!payload.length) {
        return NextResponse.json({ error: "At least one variant is required" }, { status: 400 })
    }

    if (payload.some((variant: { size: string | null; color: string | null }) => !variant.size && !variant.color)) {
        return NextResponse.json({ error: "Each variant must include a size or color" }, { status: 400 })
    }

    let adminClient: any
    try {
        adminClient = createAdminClient()
    } catch {
        adminClient = supabase
    }

    // Fetch parent product SKU so blank variant SKUs can be auto-generated cleanly
    const { data: parentProduct } = await adminClient
        .from("products")
        .select("sku, name")
        .eq("id", params.id)
        .maybeSingle()

    const baseSku =
        parentProduct?.sku ||
        `KL-${String(parentProduct?.name || "PRD").replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 3) || "PRD"}`

    const rowsToInsert = payload.map(
        (variant: {
            sku: string | null
            size: string | null
            color: string | null
            colorHex: string | null
            priceAdjustment: number
            stockQuantity: number
            lowStockThreshold: number
            isActive: boolean
        }) => {
            let finalSku = variant.sku
            if (!finalSku) {
                const colorPart = (variant.color || "")
                    .replace(/[^a-zA-Z0-9]/g, "")
                    .toUpperCase()
                    .slice(0, 3)
                const sizePart = (variant.size || "")
                    .replace(/[^a-zA-Z0-9]/g, "")
                    .toUpperCase()
                    .slice(0, 4)
                const randPart = Math.random().toString(36).substring(2, 5).toUpperCase()
                finalSku = [baseSku, colorPart, sizePart, randPart].filter(Boolean).join("-")
            }

            return {
                product_id: params.id,
                sku: finalSku,
                size: variant.size,
                color: variant.color,
                color_hex: variant.colorHex,
                price_adjustment: variant.priceAdjustment,
                stock_quantity: variant.stockQuantity,
                low_stock_threshold: variant.lowStockThreshold,
                is_active: variant.isActive,
            }
        }
    )

    const { data, error } = await adminClient
        .from("product_variants")
        .insert(rowsToInsert)
        .select("id, stock_quantity, low_stock_threshold")

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Automatically seed branch_inventory for the product's branch so it appears in Inventory & POS immediately
    const { data: prodInfo } = await adminClient
        .from("products")
        .select("branch_id")
        .eq("id", params.id)
        .maybeSingle()

    let targetBranchId: string | null = prodInfo?.branch_id || admin.profile.branch_id || null
    if (!targetBranchId) {
        const { data: defBranch } = await adminClient
            .from("branches")
            .select("id")
            .eq("is_active", true)
            .order("is_default", { ascending: false })
            .limit(1)
            .maybeSingle()
        targetBranchId = defBranch?.id || null
    }

    if (targetBranchId && Array.isArray(data) && data.length > 0) {
        await adminClient.from("branch_inventory").upsert(
            data.map((v: any) => ({
                branch_id: targetBranchId,
                product_id: params.id,
                variant_id: v.id,
                quantity: Math.max(0, Number(v.stock_quantity || 0)),
                low_stock_threshold: Number(v.low_stock_threshold ?? 5),
            })),
            { onConflict: "branch_id,variant_id" }
        )

        const initialMovements = data
            .filter((v: any) => Number(v.stock_quantity || 0) > 0)
            .map((v: any) => ({
                branch_id: targetBranchId,
                product_id: params.id,
                variant_id: v.id,
                movement_type: "stock_in",
                quantity_change: Number(v.stock_quantity),
                quantity_before: 0,
                quantity_after: Number(v.stock_quantity),
                note: "Initial stock on product creation",
                created_by: admin.user.id,
            }))

        if (initialMovements.length > 0) {
            await adminClient.from("inventory_movements").insert(initialMovements)
        }
    }

    return NextResponse.json({ ids: data?.map((item: { id: string }) => item.id) || [] }, { status: 201 })
}