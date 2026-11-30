import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireStaff } from "@/lib/admin/requireAdmin"
import { logAuditEvent } from "@/lib/admin/audit"

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const movementType = String(body?.movementType || "")
        const productId = String(body?.productId || "")
        const variantId = String(body?.variantId || "")
        const quantity = Math.floor(Number(body?.quantity || 0))
        const note = body?.note ? String(body.note).trim() : null
        const requestedBranchId = body?.branchId ? String(body.branchId) : ""
        const targetBranchId = body?.targetBranchId ? String(body.targetBranchId) : ""

        const requiredPerm =
            movementType === "stock_in" || movementType === "return"
                ? "can_stock_in"
                : movementType === "transfer"
                ? "can_transfer_stock"
                : "can_stock_out"

        const supabase = await createClient()
        const auth = await requireStaff(supabase, requiredPerm)
        if ("response" in auth) return auth.response

        const isAdmin = auth.profile.role === "admin"
        const branchId = isAdmin ? requestedBranchId : auth.profile.branch_id || ""

        if (!branchId || !productId || !variantId || quantity <= 0) {
            return NextResponse.json(
                { error: "Branch, product, variant, and positive quantity are required" },
                { status: 400 }
            )
        }

        const supabaseAdmin = createAdminClient()

        // Fetch current quantity at source branch
        const { data: currentRow } = await (supabaseAdmin as any)
            .from("branch_inventory")
            .select("id, quantity")
            .eq("branch_id", branchId)
            .eq("variant_id", variantId)
            .maybeSingle()

        const beforeQty = Number(currentRow?.quantity || 0)

        if (movementType === "transfer") {
            if (!targetBranchId || targetBranchId === branchId) {
                return NextResponse.json(
                    { error: "Please select a different destination branch for transfer" },
                    { status: 400 }
                )
            }
            if (beforeQty < quantity) {
                return NextResponse.json(
                    { error: `Not enough stock to transfer (available: ${beforeQty})` },
                    { status: 400 }
                )
            }

            const afterSourceQty = beforeQty - quantity

            await (supabaseAdmin as any)
                .from("branch_inventory")
                .upsert(
                    {
                        branch_id: branchId,
                        product_id: productId,
                        variant_id: variantId,
                        quantity: afterSourceQty,
                    },
                    { onConflict: "branch_id,variant_id" }
                )

            const { data: destRow } = await (supabaseAdmin as any)
                .from("branch_inventory")
                .select("id, quantity")
                .eq("branch_id", targetBranchId)
                .eq("variant_id", variantId)
                .maybeSingle()

            const destBeforeQty = Number(destRow?.quantity || 0)
            const destAfterQty = destBeforeQty + quantity

            await (supabaseAdmin as any)
                .from("branch_inventory")
                .upsert(
                    {
                        branch_id: targetBranchId,
                        product_id: productId,
                        variant_id: variantId,
                        quantity: destAfterQty,
                    },
                    { onConflict: "branch_id,variant_id" }
                )

            await (supabaseAdmin as any).from("inventory_movements").insert([
                {
                    branch_id: branchId,
                    product_id: productId,
                    variant_id: variantId,
                    movement_type: "transfer_out",
                    quantity_change: -quantity,
                    quantity_before: beforeQty,
                    quantity_after: afterSourceQty,
                    related_branch_id: targetBranchId,
                    note: note || "Branch transfer out",
                    created_by: auth.user.id,
                },
                {
                    branch_id: targetBranchId,
                    product_id: productId,
                    variant_id: variantId,
                    movement_type: "transfer_in",
                    quantity_change: quantity,
                    quantity_before: destBeforeQty,
                    quantity_after: destAfterQty,
                    related_branch_id: branchId,
                    note: note || "Branch transfer in",
                    created_by: auth.user.id,
                },
            ])

            await logAuditEvent({
                actorId: auth.user.id,
                actorEmail: auth.profile.email,
                actorRole: auth.profile.role,
                branchId,
                action: "inventory.transfer",
                entityType: "inventory",
                entityId: variantId,
                summary: `Transferred ${quantity} unit(s) to another branch (${beforeQty} -> ${afterSourceQty})`,
                details: {
                    productId,
                    variantId,
                    fromBranchId: branchId,
                    toBranchId: targetBranchId,
                    quantity,
                    note,
                },
            })

            return NextResponse.json({
                success: true,
                sourceAfter: afterSourceQty,
                destinationAfter: destAfterQty,
            })
        }

        // Stock In / Return / Stock Out / Adjustment
        const isAddition = movementType === "stock_in" || movementType === "return"
        const delta = isAddition ? quantity : -quantity
        const afterQty = beforeQty + delta

        if (afterQty < 0) {
            return NextResponse.json(
                { error: `Insufficient stock in this branch (available: ${beforeQty})` },
                { status: 400 }
            )
        }

        const { error: upsertErr } = await (supabaseAdmin as any)
            .from("branch_inventory")
            .upsert(
                {
                    branch_id: branchId,
                    product_id: productId,
                    variant_id: variantId,
                    quantity: afterQty,
                },
                { onConflict: "branch_id,variant_id" }
            )

        if (upsertErr) {
            return NextResponse.json({ error: upsertErr.message }, { status: 400 })
        }

        await (supabaseAdmin as any).from("inventory_movements").insert({
            branch_id: branchId,
            product_id: productId,
            variant_id: variantId,
            movement_type: movementType,
            quantity_change: delta,
            quantity_before: beforeQty,
            quantity_after: afterQty,
            note,
            created_by: auth.user.id,
        })

        await logAuditEvent({
            actorId: auth.user.id,
            actorEmail: auth.profile.email,
            actorRole: auth.profile.role,
            branchId,
            action: `inventory.${movementType}`,
            entityType: "inventory",
            entityId: variantId,
            summary: `${movementType.replace("_", " ").toUpperCase()} of ${quantity} unit(s) (${beforeQty} -> ${afterQty})${note ? ` — ${note}` : ""}`,
            details: { productId, variantId, quantity, beforeQty, afterQty, note },
        })

        return NextResponse.json({
            success: true,
            quantityBefore: beforeQty,
            quantityAfter: afterQty,
        })
    } catch (error: any) {
        return NextResponse.json(
            { error: error?.message || "Failed to record stock movement" },
            { status: 500 }
        )
    }
}
