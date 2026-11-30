import Link from "next/link"
import { redirect } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin } from "@/lib/admin/requireAdmin"

export const dynamic = "force-dynamic"

type DashboardOrder = {
    id: string
    order_number: string
    email: string
    total: number
    status: string | null
    created_at: string | null
}

type DashboardOrder30 = {
    id: string
    total: number
    status: string | null
    created_at: string | null
}

type DashboardOrderItem = {
    product_name: string
    quantity: number
    created_at: string | null
}

function currency(n: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(n)
}

export default async function AdminDashboardPage() {
    const authClient = await createClient()
    const adminCheck = await requireAdmin(authClient)
    if ("response" in adminCheck) {
        redirect("/login")
    }

    const supabase = createAdminClient()

    const now = new Date()
    const startOfToday = new Date(now)
    startOfToday.setHours(0, 0, 0, 0)

    const start30 = new Date(now)
    start30.setDate(start30.getDate() - 29)
    start30.setHours(0, 0, 0, 0)

    const ordersTodayRes = await supabase
        .from("orders")
        .select("id, order_number, email, total, status, created_at")
        .gte("created_at", startOfToday.toISOString())

    const orders30Res = await supabase
        .from("orders")
        .select("id, total, status, created_at")
        .gte("created_at", start30.toISOString())

    const customersCountRes = await supabase
        .from("user_profiles")
        .select("id", { count: "exact", head: true })

    const lowStockCountRes = await supabase
        .from("product_variants")
        .select("id", { count: "exact", head: true })
        .lt("stock_quantity", 5)
        .eq("is_active", true)

    const recentOrdersRes = await supabase
        .from("orders")
        .select("id, order_number, email, total, status, created_at")
        .order("created_at", { ascending: false })
        .limit(10)

    const orderItems30Res = await supabase
        .from("order_items")
        .select("product_name, quantity, created_at")
        .gte("created_at", start30.toISOString())

    const ordersTodaySafe = (ordersTodayRes.data ?? []) as DashboardOrder[]
    const orders30Safe = (orders30Res.data ?? []) as DashboardOrder30[]
    const recentOrdersSafe = (recentOrdersRes.data ?? []) as DashboardOrder[]
    const orderItems30Safe = (orderItems30Res.data ?? []) as DashboardOrderItem[]

    const revenueToday = ordersTodaySafe.reduce((sum, o) => sum + (o.total ?? 0), 0)
    const ordersTodayCount = ordersTodaySafe.length

    const customersCount = customersCountRes.count ?? 0
    const lowStockCount = lowStockCountRes.count ?? 0

    const statusCounts = orders30Safe.reduce(
        (acc, o) => {
            const s = (o.status ?? "unknown").toLowerCase()
            acc[s] = (acc[s] ?? 0) + 1
            return acc
        },
        {} as Record<string, number>
    )

    const bestSellingMap = new Map<string, number>()
    for (const item of orderItems30Safe) {
        const name = item.product_name || "Unknown"
        bestSellingMap.set(name, (bestSellingMap.get(name) ?? 0) + (item.quantity ?? 0))
    }
    const bestSelling = Array.from(bestSellingMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)

    const statusPalette: Record<string, string> = {
        pending: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300",
        processing: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
        shipped: "bg-purple-500/15 text-purple-700 dark:text-purple-300",
        delivered: "bg-green-500/15 text-green-700 dark:text-green-300",
        cancelled: "bg-red-500/15 text-red-700 dark:text-red-300",
        refunded: "bg-red-500/15 text-red-700 dark:text-red-300",
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">Dashboard</h1>
                    <p className="text-sm text-muted-foreground">
                        Store overview for today and the last 30 days.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button asChild variant="luxury">
                        <Link href="/admin/products/new">Add Product</Link>
                    </Button>
                    <Button asChild variant="outline">
                        <Link href="/admin/products">Manage Products</Link>
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-lg border bg-background p-4">
                    <div className="text-sm text-muted-foreground">Today’s Revenue</div>
                    <div className="mt-2 text-2xl font-semibold">{currency(revenueToday)}</div>
                    <div className="mt-1 text-xs text-muted-foreground">Live (based on orders)</div>
                </div>
                <div className="rounded-lg border bg-background p-4">
                    <div className="text-sm text-muted-foreground">Orders Today</div>
                    <div className="mt-2 text-2xl font-semibold">{ordersTodayCount}</div>
                    <div className="mt-1 text-xs text-muted-foreground">New orders since midnight</div>
                </div>
                <div className="rounded-lg border bg-background p-4">
                    <div className="text-sm text-muted-foreground">Total Customers</div>
                    <div className="mt-2 text-2xl font-semibold">{customersCount}</div>
                    <div className="mt-1 text-xs text-muted-foreground">All-time profiles</div>
                </div>
                <div className="rounded-lg border bg-background p-4">
                    <div className="text-sm text-muted-foreground">Low Stock Alerts</div>
                    <div className="mt-2 text-2xl font-semibold">{lowStockCount}</div>
                    <div className="mt-1 text-xs text-muted-foreground">Variants with stock &lt; 5</div>
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-lg border bg-background p-4">
                    <div className="flex items-center justify-between">
                        <h2 className="font-medium">Orders by Status (Last 30 Days)</h2>
                        <span className="text-xs text-muted-foreground">{orders30Safe.length} total</span>
                    </div>
                    <div className="mt-4 space-y-2">
                        {Object.entries(statusCounts)
                            .sort((a, b) => b[1] - a[1])
                            .slice(0, 8)
                            .map(([status, count]) => {
                                const pct = orders30Safe.length
                                    ? Math.round((count / orders30Safe.length) * 100)
                                    : 0
                                return (
                                    <div key={status} className="grid grid-cols-[120px_1fr_48px] items-center gap-3">
                                        <div className="text-sm capitalize text-muted-foreground">
                                            {status}
                                        </div>
                                        <div className="h-2 rounded bg-muted overflow-hidden">
                                            <div
                                                className="h-full rounded bg-foreground/70"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                        <div className="text-xs text-muted-foreground text-right">{count}</div>
                                    </div>
                                )
                            })}
                    </div>
                </div>

                <div className="rounded-lg border bg-background p-4">
                    <div className="flex items-center justify-between">
                        <h2 className="font-medium">Best Selling Products (Last 30 Days)</h2>
                        <span className="text-xs text-muted-foreground">Top 10</span>
                    </div>
                    <div className="mt-4 space-y-3">
                        {bestSelling.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No sales data yet.</p>
                        ) : (
                            bestSelling.map(([name, qty]) => (
                                <div key={name} className="flex items-center justify-between gap-3">
                                    <div className="text-sm truncate">{name}</div>
                                    <div className="text-xs text-muted-foreground">{qty} sold</div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <div className="rounded-lg border bg-background p-4">
                <div className="flex items-center justify-between">
                    <h2 className="font-medium">Recent Orders</h2>
                    <Button asChild variant="outline" size="sm">
                        <Link href="/admin/orders">View all</Link>
                    </Button>
                </div>

                <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="text-muted-foreground">
                            <tr className="border-b">
                                <th className="py-2 text-left font-medium">Order #</th>
                                <th className="py-2 text-left font-medium">Customer</th>
                                <th className="py-2 text-left font-medium">Date</th>
                                <th className="py-2 text-right font-medium">Total</th>
                                <th className="py-2 text-left font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrdersSafe.map((o) => {
                                const status = (o.status ?? "pending").toLowerCase()
                                return (
                                    <tr key={o.id} className="border-b last:border-b-0">
                                        <td className="py-3">
                                            <Link
                                                href={`/admin/orders/${o.id}`}
                                                className="font-medium hover:underline"
                                            >
                                                {o.order_number}
                                            </Link>
                                        </td>
                                        <td className="py-3 text-muted-foreground">{o.email}</td>
                                        <td className="py-3 text-muted-foreground">
                                            {o.created_at ? new Date(o.created_at).toLocaleString() : "—"}
                                        </td>
                                        <td className="py-3 text-right">{currency(o.total ?? 0)}</td>
                                        <td className="py-3">
                                            <Badge className={statusPalette[status] ?? "bg-muted text-foreground"}>
                                                {status}
                                            </Badge>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
