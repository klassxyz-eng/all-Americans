export type StaffRole = "admin" | "store_keeper" | "sales"
export type UserRole = StaffRole | "user"

export const STAFF_ROLES: StaffRole[] = ["admin", "store_keeper", "sales"]

export type PermissionKey =
    | "can_manage_products"
    | "can_stock_in"
    | "can_stock_out"
    | "can_transfer_stock"
    | "can_record_sales"
    | "can_view_orders"
    | "can_view_customers"
    | "can_manage_storefront"
    | "can_view_audit_logs"
    | "can_manage_staff"
    | "can_manage_branches"

export type PermissionMap = Record<PermissionKey, boolean>

export const PERMISSION_DEFINITIONS: Array<{
    key: PermissionKey
    label: string
    description: string
}> = [
    {
        key: "can_manage_products",
        label: "Manage Products",
        description: "Upload new products and edit product details for their branch",
    },
    {
        key: "can_stock_in",
        label: "Stock In (Receive)",
        description: "Add incoming stock quantities to their branch",
    },
    {
        key: "can_stock_out",
        label: "Stock Out & Adjustments",
        description: "Remove damaged/lost stock or adjust stock counts",
    },
    {
        key: "can_transfer_stock",
        label: "Transfer Stock",
        description: "Transfer inventory between branches",
    },
    {
        key: "can_record_sales",
        label: "Walk-in POS Sales",
        description: "Record in-store walk-in customer sales (Cash / MoMo / Card)",
    },
    {
        key: "can_view_orders",
        label: "View & Update Orders",
        description: "View orders and update order fulfillment status",
    },
    {
        key: "can_view_customers",
        label: "View Customers",
        description: "View customer directory",
    },
    {
        key: "can_manage_storefront",
        label: "Manage Storefront",
        description: "Edit categories, hero banners, campaigns, blog & newsletter",
    },
    {
        key: "can_view_audit_logs",
        label: "View Audit Logs",
        description: "Inspect full staff activity and permission change history",
    },
    {
        key: "can_manage_branches",
        label: "Manage Branches",
        description: "Create and edit physical store branches",
    },
    {
        key: "can_manage_staff",
        label: "Manage Staff & Permissions",
        description: "Create staff accounts and grant or revoke permissions",
    },
]

const ALL_TRUE: PermissionMap = {
    can_manage_products: true,
    can_stock_in: true,
    can_stock_out: true,
    can_transfer_stock: true,
    can_record_sales: true,
    can_view_orders: true,
    can_view_customers: true,
    can_manage_storefront: true,
    can_view_audit_logs: true,
    can_manage_staff: true,
    can_manage_branches: true,
}

export const DEFAULT_ROLE_PERMISSIONS: Record<StaffRole, PermissionMap> = {
    admin: { ...ALL_TRUE },
    store_keeper: {
        can_manage_products: true,
        can_stock_in: true,
        can_stock_out: true,
        can_transfer_stock: true,
        can_record_sales: true,
        can_view_orders: true,
        can_view_customers: false,
        can_manage_storefront: false,
        can_view_audit_logs: false,
        can_manage_staff: false,
        can_manage_branches: false,
    },
    sales: {
        can_manage_products: false,
        can_stock_in: false,
        can_stock_out: false,
        can_transfer_stock: false,
        can_record_sales: true,
        can_view_orders: true,
        can_view_customers: false,
        can_manage_storefront: false,
        can_view_audit_logs: false,
        can_manage_staff: false,
        can_manage_branches: false,
    },
}

export function isStaffRole(role: string | null | undefined): role is StaffRole {
    return role === "admin" || role === "store_keeper" || role === "sales"
}

export function resolvePermissions(
    role: string | null | undefined,
    overrides?: Record<string, unknown> | null
): PermissionMap {
    if (role === "admin") {
        return { ...ALL_TRUE }
    }

    const base: PermissionMap = isStaffRole(role)
        ? { ...DEFAULT_ROLE_PERMISSIONS[role] }
        : {
              can_manage_products: false,
              can_stock_in: false,
              can_stock_out: false,
              can_transfer_stock: false,
              can_record_sales: false,
              can_view_orders: false,
              can_view_customers: false,
              can_manage_storefront: false,
              can_view_audit_logs: false,
              can_manage_staff: false,
              can_manage_branches: false,
          }

    if (overrides && typeof overrides === "object") {
        for (const def of PERMISSION_DEFINITIONS) {
            const val = overrides[def.key]
            if (typeof val === "boolean") {
                base[def.key] = val
            }
        }
    }

    return base
}

export function hasPermission(
    role: string | null | undefined,
    overrides: Record<string, unknown> | null | undefined,
    permission: PermissionKey
): boolean {
    return resolvePermissions(role, overrides)[permission] === true
}

export function getDefaultAdminLanding(role: string | null | undefined): string {
    if (role === "sales") return "/admin/pos"
    if (role === "store_keeper") return "/admin/inventory"
    return "/admin/dashboard"
}
