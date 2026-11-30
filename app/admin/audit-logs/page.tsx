"use client"

import { useEffect, useState } from "react"
import { History, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"

interface AuditLogRow {
    id: string
    actor_email: string | null
    actor_role: string | null
    action: string
    entity_type: string
    entity_id: string | null
    summary: string
    details: Record<string, unknown>
    created_at: string
    branch: { id: string; name: string; code: string } | null
}

export default function AdminAuditLogsPage() {
    const { toast } = useToast()
    const [logs, setLogs] = useState<AuditLogRow[]>([])
    const [branches, setBranches] = useState<Array<{ id: string; name: string; code: string }>>([])
    const [branchFilter, setBranchFilter] = useState("all")
    const [actionFilter, setActionFilter] = useState("all")
    const [loading, setLoading] = useState(true)

    const fetchLogs = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams()
            if (branchFilter !== "all") params.set("branchId", branchFilter)
            if (actionFilter !== "all") params.set("action", actionFilter)

            const [logsRes, branchRes] = await Promise.all([
                fetch(`/api/admin/audit-logs?${params.toString()}`),
                fetch("/api/admin/branches"),
            ])
            const logsJson = await logsRes.json()
            const branchJson = await branchRes.json()
            if (!logsRes.ok) throw new Error(logsJson.error || "Failed to load audit logs")

            setLogs(logsJson.logs || [])
            setBranches(branchJson.branches || [])
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchLogs()
    }, [branchFilter, actionFilter])

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-serif text-3xl font-semibold flex items-center gap-2">
                        <History className="h-7 w-7" />
                        Audit Logs
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Complete activity trail across all branches: stock movements, sales, staff creation, and permission changes.
                    </p>
                </div>
                <Button variant="outline" onClick={fetchLogs} disabled={loading}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                    Refresh
                </Button>
            </div>

            <div className="flex flex-wrap gap-3">
                <select
                    value={branchFilter}
                    onChange={(e) => setBranchFilter(e.target.value)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                    <option value="all">All Branches</option>
                    {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                            {b.name} ({b.code})
                        </option>
                    ))}
                </select>

                <select
                    value={actionFilter}
                    onChange={(e) => setActionFilter(e.target.value)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                    <option value="all">All Actions</option>
                    <option value="inventory">Inventory (In / Out / Transfers)</option>
                    <option value="pos">Walk-in POS Sales</option>
                    <option value="staff">Staff &amp; Permissions</option>
                    <option value="branch">Branches</option>
                    <option value="product">Products</option>
                </select>
            </div>

            <div className="bg-card border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 border-b text-left">
                            <tr>
                                <th className="p-3 font-medium">Date &amp; Time</th>
                                <th className="p-3 font-medium">Actor</th>
                                <th className="p-3 font-medium">Branch</th>
                                <th className="p-3 font-medium">Action</th>
                                <th className="p-3 font-medium">Summary</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                        Loading audit trail...
                                    </td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                        No audit log entries yet.
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-muted/30">
                                        <td className="p-3 whitespace-nowrap text-xs text-muted-foreground">
                                            {new Date(log.created_at).toLocaleString()}
                                        </td>
                                        <td className="p-3">
                                            <div className="font-medium text-xs">
                                                {log.actor_email || "System"}
                                            </div>
                                            {log.actor_role && (
                                                <div className="text-[11px] uppercase text-muted-foreground">
                                                    {log.actor_role}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-3 text-xs">
                                            {log.branch ? `${log.branch.name} (${log.branch.code})` : "—"}
                                        </td>
                                        <td className="p-3">
                                            <span className="font-mono text-xs px-2 py-0.5 rounded bg-muted">
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="p-3 text-xs">{log.summary}</td>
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
