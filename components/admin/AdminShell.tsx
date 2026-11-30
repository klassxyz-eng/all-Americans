"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import * as React from "react"
import {
    Building2,
    FileText,
    History,
    Image,
    LayoutDashboard,
    Mail,
    Menu,
    Package,
    Plus,
    Settings,
    Shield,
    ShoppingBag,
    ShoppingCart,
    Users,
    Warehouse,
} from "lucide-react"

import { signOut } from "@/app/auth/actions"
import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import type { PermissionKey, PermissionMap, StaffRole } from "@/lib/admin/permissions"

type AdminShellProps = {
    children: React.ReactNode
}

interface StaffSession {
    id: string
    email: string | null
    first_name: string | null
    last_name: string | null
    role: StaffRole
    branch: { id: string; name: string; code: string } | null
    permissions: PermissionMap
}

type NavItem = {
    href: string
    label: string
    icon: React.ComponentType<{ className?: string }>
    requiredPerm?: PermissionKey
    anyPerm?: PermissionKey[]
    adminOnly?: boolean
}

const navItems: NavItem[] = [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, adminOnly: true },
    { href: "/admin/pos", label: "Walk-in POS", icon: ShoppingBag, requiredPerm: "can_record_sales" },
    {
        href: "/admin/inventory",
        label: "Inventory",
        icon: Warehouse,
        anyPerm: ["can_stock_in", "can_stock_out", "can_transfer_stock", "can_record_sales"],
    },
    { href: "/admin/products", label: "Products", icon: Package, requiredPerm: "can_manage_products" },
    { href: "/admin/orders", label: "Orders", icon: ShoppingCart, requiredPerm: "can_view_orders" },
    { href: "/admin/branches", label: "Branches", icon: Building2, requiredPerm: "can_manage_branches" },
    { href: "/admin/staff", label: "Staff & Access", icon: Shield, requiredPerm: "can_manage_staff" },
    { href: "/admin/audit-logs", label: "Audit Logs", icon: History, requiredPerm: "can_view_audit_logs" },
    { href: "/admin/categories", label: "Categories", icon: FileText, requiredPerm: "can_manage_storefront" },
    { href: "/admin/banners", label: "Hero Banners", icon: Image, requiredPerm: "can_manage_storefront" },
    { href: "/admin/campaign-sections", label: "Campaign Sections", icon: Image, requiredPerm: "can_manage_storefront" },
    { href: "/admin/about-images", label: "About Images", icon: Image, requiredPerm: "can_manage_storefront" },
    { href: "/admin/customers", label: "Customers", icon: Users, requiredPerm: "can_view_customers" },
    { href: "/admin/newsletter", label: "Newsletter", icon: Mail, requiredPerm: "can_manage_storefront" },
    { href: "/admin/blog", label: "Blog", icon: FileText, requiredPerm: "can_manage_storefront" },
    { href: "/admin/settings", label: "Settings", icon: Settings, adminOnly: true },
]

function Breadcrumbs({ pathname }: { pathname: string }) {
    const segments = pathname
        .split("/")
        .filter(Boolean)
        .slice(1)

    const crumbs = [{ href: "/admin/dashboard", label: "Admin" }].concat(
        segments.map((seg, idx) => {
            const href = "/admin/" + segments.slice(0, idx + 1).join("/")
            const label = seg
                .replace(/-/g, " ")
                .replace(/\b\w/g, (c) => c.toUpperCase())
            return { href, label }
        })
    )

    return (
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
            <ol className="flex items-center gap-2">
                {crumbs.map((c, i) => (
                    <li key={c.href} className="flex items-center gap-2">
                        {i > 0 && <span className="opacity-50">/</span>}
                        <Link
                            href={c.href}
                            className={cn(
                                "hover:text-foreground transition-colors",
                                i === crumbs.length - 1 && "text-foreground"
                            )}
                        >
                            {c.label}
                        </Link>
                    </li>
                ))}
            </ol>
        </nav>
    )
}

function canSeeNavItem(item: NavItem, staff: StaffSession | null): boolean {
    if (!staff) return true
    if (staff.role === "admin") return true
    if (item.adminOnly) return false
    if (item.requiredPerm) return staff.permissions[item.requiredPerm] === true
    if (item.anyPerm) return item.anyPerm.some((p) => staff.permissions[p] === true)
    return true
}

function Nav({
    staff,
    onNavigate,
}: {
    staff: StaffSession | null
    onNavigate?: () => void
}) {
    const pathname = usePathname()
    const visibleItems = navItems.filter((item) => canSeeNavItem(item, staff))
    const canAddProduct = !staff || staff.role === "admin" || staff.permissions.can_manage_products
    const canAddBlog = !staff || staff.role === "admin" || staff.permissions.can_manage_storefront

    return (
        <div className="flex h-full flex-col">
            <div className="px-4 py-4 border-b">
                <div className="flex items-center justify-between gap-2">
                    <Link href="/" className="font-serif text-lg tracking-wide leading-tight">
                        All American Boutique
                    </Link>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                    {staff?.branch
                        ? `${staff.branch.name} (${staff.branch.code})`
                        : staff?.role === "admin"
                        ? "Admin Console • All Branches"
                        : "Staff Console"}
                </p>
            </div>

            <div className="p-2 overflow-y-auto flex-1">
                {visibleItems.map((item) => {
                    const active = pathname?.startsWith(item.href)
                    const Icon = item.icon
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavigate}
                            className={cn(
                                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                                active
                                    ? "bg-secondary text-secondary-foreground font-medium"
                                    : "hover:bg-accent hover:text-accent-foreground"
                            )}
                        >
                            <Icon className="h-4 w-4" />
                            <span>{item.label}</span>
                        </Link>
                    )
                })}

                {(canAddProduct || canAddBlog) && (
                    <>
                        <div className="mt-3 px-3">
                            <div className="h-px bg-border" />
                        </div>

                        <div className="mt-3 grid gap-2 px-2">
                            {canAddProduct && (
                                <Button asChild variant="outline" size="sm" className="justify-start">
                                    <Link href="/admin/products/new" onClick={onNavigate}>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add New Product
                                    </Link>
                                </Button>
                            )}
                            {canAddBlog && (
                                <Button asChild variant="outline" size="sm" className="justify-start">
                                    <Link href="/admin/blog/new" onClick={onNavigate}>
                                        <Plus className="h-4 w-4 mr-2" />
                                        New Blog Post
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </>
                )}
            </div>

            <div className="mt-auto p-4 border-t">
                <form action={signOut}>
                    <Button type="submit" variant="outline" className="w-full">
                        Logout
                    </Button>
                </form>
            </div>
        </div>
    )
}

export function AdminShell({ children }: AdminShellProps) {
    const pathname = usePathname() || "/admin/dashboard"
    const [open, setOpen] = React.useState(false)
    const [staff, setStaff] = React.useState<StaffSession | null>(null)

    React.useEffect(() => {
        fetch("/api/admin/me")
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
                if (data?.staff) setStaff(data.staff)
            })
            .catch(() => {})
    }, [])

    const roleDisplay =
        staff?.role === "admin"
            ? "Administrator"
            : staff?.role === "store_keeper"
            ? "Store Keeper"
            : staff?.role === "sales"
            ? "Sales User"
            : "Staff"

    return (
        <div className="min-h-screen bg-muted/30">
            <div className="flex min-h-screen">
                <aside className="hidden md:block w-72 border-r bg-background">
                    <Nav staff={staff} />
                </aside>

                <div className="flex-1 flex flex-col">
                    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                        <div className="flex items-center gap-3 px-4 py-3">
                            <Sheet open={open} onOpenChange={setOpen}>
                                <SheetTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        className="md:hidden"
                                        aria-label="Open admin menu"
                                    >
                                        <Menu className="h-4 w-4" />
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="left" className="p-0 w-80">
                                    <SheetHeader className="sr-only">
                                        <SheetTitle>Admin menu</SheetTitle>
                                    </SheetHeader>
                                    <Nav staff={staff} onNavigate={() => setOpen(false)} />
                                </SheetContent>
                            </Sheet>

                            <div className="flex-1">
                                <Breadcrumbs pathname={pathname} />
                            </div>

                            <div className="hidden sm:flex items-center gap-3">
                                <div className="text-sm text-right">
                                    <div className="font-medium leading-none">{roleDisplay}</div>
                                    <div className="text-xs text-muted-foreground">
                                        {staff?.branch
                                            ? `${staff.branch.name} (${staff.branch.code})`
                                            : staff?.role === "admin"
                                            ? "All Branches"
                                            : staff?.email || ""}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </header>

                    <main className="flex-1 p-4 lg:p-6">{children}</main>
                </div>
            </div>
        </div>
    )
}
