import { NextResponse } from "next/server"
import type { User } from "@supabase/supabase-js"
import {
    hasPermission,
    isStaffRole,
    resolvePermissions,
    type PermissionKey,
    type PermissionMap,
    type StaffRole,
} from "./permissions"

export interface StaffProfile {
    id: string
    email: string | null
    first_name: string | null
    last_name: string | null
    role: StaffRole
    branch_id: string | null
    is_active: boolean
    permissions: PermissionMap
}

type RequireStaffResult =
    | { user: User; profile: StaffProfile }
    | { response: NextResponse }

export async function requireStaff(
    supabase: any,
    requiredPermission?: PermissionKey
): Promise<RequireStaffResult> {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
        return {
            response: NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            ),
        }
    }

    const { data: profileRow, error: profileError } = await supabase
        .from("user_profiles")
        .select("id, email, first_name, last_name, role, branch_id, is_active, permissions")
        .eq("id", user.id)
        .single()

    if (
        profileError ||
        !profileRow ||
        profileRow.is_active === false ||
        !isStaffRole(profileRow.role)
    ) {
        return {
            response: NextResponse.json(
                { error: "Forbidden" },
                { status: 403 }
            ),
        }
    }

    const resolvedPermissions = resolvePermissions(
        profileRow.role,
        profileRow.permissions
    )

    if (
        requiredPermission &&
        !hasPermission(profileRow.role, profileRow.permissions, requiredPermission)
    ) {
        return {
            response: NextResponse.json(
                { error: `Forbidden: missing permission (${requiredPermission})` },
                { status: 403 }
            ),
        }
    }

    return {
        user,
        profile: {
            id: profileRow.id,
            email: profileRow.email || user.email || null,
            first_name: profileRow.first_name || null,
            last_name: profileRow.last_name || null,
            role: profileRow.role,
            branch_id: profileRow.branch_id || null,
            is_active: profileRow.is_active !== false,
            permissions: resolvedPermissions,
        },
    }
}

export async function requireAdmin(
    supabase: any
): Promise<RequireStaffResult> {
    const result = await requireStaff(supabase)
    if ("response" in result) return result

    if (result.profile.role !== "admin") {
        return {
            response: NextResponse.json(
                { error: "Forbidden: Admin access required" },
                { status: 403 }
            ),
        }
    }

    return result
}
