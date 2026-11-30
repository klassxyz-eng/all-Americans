import Link from "next/link"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin } from "@/lib/admin/requireAdmin"

export const dynamic = "force-dynamic"

interface CustomerProfile {
    id: string
    email: string | null
    first_name: string | null
    last_name: string | null
    phone: string | null
    role: string | null
    is_active: boolean | null
    login_count: number | null
    last_login: string | null
    created_at: string | null
}

export default async function AdminCustomersPage() {
    const authClient = await createClient()
    const adminCheck = await requireAdmin(authClient)
    if ("response" in adminCheck) {
        redirect("/login")
    }

    const adminClient = createAdminClient()
    const { data, error } = await (adminClient as any)
        .from("user_profiles")
        .select("id, email, first_name, last_name, phone, role, is_active, login_count, last_login, created_at")
        .order("created_at", { ascending: false })

    const customers = (data ?? []) as CustomerProfile[]

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">Customers</h1>
                    <p className="text-sm text-muted-foreground">
                        {customers.length} registered {customers.length === 1 ? "account" : "accounts"}
                    </p>
                </div>
                <Button asChild variant="outline">
                    <Link href="/admin/dashboard">Back to Dashboard</Link>
                </Button>
            </div>

            {error ? (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                    Failed to load customer profiles. Please try again.
                </div>
            ) : customers.length === 0 ? (
                <div className="rounded-lg border bg-background p-8 text-center text-sm text-muted-foreground">
                    No registered customers yet.
                </div>
            ) : (
                <div className="rounded-lg border bg-background overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="border-b bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Customer</th>
                                <th className="px-4 py-3 font-medium">Role</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 font-medium">Logins</th>
                                <th className="px-4 py-3 font-medium">Last Login</th>
                                <th className="px-4 py-3 font-medium">Joined</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {customers.map((customer) => {
                                const fullName = [customer.first_name, customer.last_name]
                                    .filter(Boolean)
                                    .join(" ")
                                return (
                                    <tr key={customer.id} className="hover:bg-muted/30">
                                        <td className="px-4 py-3">
                                            <div className="font-medium">
                                                {fullName || "Unnamed Customer"}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {customer.email || "—"}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge variant={customer.role === "admin" ? "default" : "secondary"}>
                                                {customer.role || "user"}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge variant={customer.is_active === false ? "destructive" : "outline"}>
                                                {customer.is_active === false ? "Inactive" : "Active"}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {customer.login_count ?? 0}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {customer.last_login
                                                ? new Date(customer.last_login).toLocaleDateString()
                                                : "Never"}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {customer.created_at
                                                ? new Date(customer.created_at).toLocaleDateString()
                                                : "—"}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}
