"use client"

import * as React from "react"
import { Mail, Trash2, Download, Search, Users } from "lucide-react"
import { Button } from "@/components/ui/button"

type Subscriber = {
    id: string
    email: string
    subscribed_at: string
    is_active: boolean
}

export default function NewsletterPage() {
    const [subscribers, setSubscribers] = React.useState<Subscriber[]>([])
    const [loading, setLoading] = React.useState(true)
    const [error, setError] = React.useState<string | null>(null)
    const [search, setSearch] = React.useState("")
    const [deleting, setDeleting] = React.useState<string | null>(null)

    const fetchSubscribers = React.useCallback(async () => {
        try {
            const res = await fetch("/api/admin/newsletter")
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to fetch")
            setSubscribers(data.subscribers || [])
        } catch (e: any) {
            setError(e.message)
        } finally {
            setLoading(false)
        }
    }, [])

    React.useEffect(() => {
        fetchSubscribers()
    }, [fetchSubscribers])

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to remove this subscriber?")) return
        setDeleting(id)
        try {
            const res = await fetch(`/api/admin/newsletter?id=${id}`, { method: "DELETE" })
            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || "Failed to delete")
            }
            setSubscribers((prev) => prev.filter((s) => s.id !== id))
        } catch (e: any) {
            alert(e.message)
        } finally {
            setDeleting(null)
        }
    }

    const handleExportCSV = () => {
        const filtered = filteredSubscribers
        if (filtered.length === 0) return

        const csv = [
            "Email,Subscribed At,Active",
            ...filtered.map(
                (s) =>
                    `${s.email},${new Date(s.subscribed_at).toISOString()},${s.is_active}`
            ),
        ].join("\n")

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `aab-newsletter-subscribers-${new Date().toISOString().split("T")[0]}.csv`
        a.click()
        URL.revokeObjectURL(url)
    }

    const filteredSubscribers = React.useMemo(() => {
        if (!search.trim()) return subscribers
        const q = search.toLowerCase()
        return subscribers.filter((s) => s.email.toLowerCase().includes(q))
    }, [subscribers, search])

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Newsletter Subscribers</h1>
                    <p className="text-sm text-muted-foreground">
                        Manage email subscriptions from the All American Boutique Circle popup.
                    </p>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportCSV}
                    disabled={filteredSubscribers.length === 0}
                >
                    <Download className="mr-2 h-4 w-4" />
                    Export CSV
                </Button>
            </div>

            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg border bg-background p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                            <Users className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Total Subscribers</p>
                            <p className="text-2xl font-semibold">{subscribers.length}</p>
                        </div>
                    </div>
                </div>
                <div className="rounded-lg border bg-background p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10">
                            <Mail className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Active</p>
                            <p className="text-2xl font-semibold">
                                {subscribers.filter((s) => s.is_active).length}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="rounded-lg border bg-background p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10">
                            <Mail className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">This Month</p>
                            <p className="text-2xl font-semibold">
                                {
                                    subscribers.filter((s) => {
                                        const d = new Date(s.subscribed_at)
                                        const now = new Date()
                                        return (
                                            d.getMonth() === now.getMonth() &&
                                            d.getFullYear() === now.getFullYear()
                                        )
                                    }).length
                                }
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                    {error}
                </div>
            )}

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                    type="text"
                    placeholder="Search by email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-lg border bg-background py-2 pl-10 pr-4 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                />
            </div>

            {/* Table */}
            <div className="rounded-lg border bg-background">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b bg-muted/50">
                                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                    Email
                                </th>
                                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                    Subscribed
                                </th>
                                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                    Status
                                </th>
                                <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSubscribers.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-4 py-12 text-center text-muted-foreground"
                                    >
                                        {search
                                            ? "No subscribers match your search."
                                            : "No subscribers yet. The popup will collect emails from visitors."}
                                    </td>
                                </tr>
                            ) : (
                                filteredSubscribers.map((sub) => (
                                    <tr
                                        key={sub.id}
                                        className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                                    >
                                        <td className="px-4 py-3 font-medium">{sub.email}</td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {new Date(sub.subscribed_at).toLocaleDateString("en-US", {
                                                year: "numeric",
                                                month: "short",
                                                day: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                    sub.is_active
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-gray-100 text-gray-600"
                                                }`}
                                            >
                                                {sub.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDelete(sub.id)}
                                                disabled={deleting === sub.id}
                                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
