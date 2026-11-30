import { createAdminClient } from "@/lib/supabase/admin"

export interface AuditLogInput {
    actorId?: string | null
    actorEmail?: string | null
    actorRole?: string | null
    branchId?: string | null
    action: string
    entityType: string
    entityId?: string | null
    summary: string
    details?: Record<string, unknown>
}

export async function logAuditEvent(input: AuditLogInput): Promise<void> {
    try {
        const supabaseAdmin = createAdminClient()
        await (supabaseAdmin as any).from("audit_logs").insert({
            actor_id: input.actorId || null,
            actor_email: input.actorEmail || null,
            actor_role: input.actorRole || null,
            branch_id: input.branchId || null,
            action: input.action,
            entity_type: input.entityType,
            entity_id: input.entityId || null,
            summary: input.summary,
            details: input.details || {},
        })
    } catch (error) {
        console.error("Failed to write audit log:", error)
    }
}
