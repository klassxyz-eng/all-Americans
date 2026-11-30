"use client"

import { useEffect, useMemo, useState } from "react"
import {
    ArrowDownCircle,
    ArrowUpCircle,
    ArrowLeftRight,
    Package,
    AlertTriangle,
    RefreshCw,
    Search,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { formatCurrency } from "@/lib/utils"

type MovementMode = "stock_in" | "stock_out" | "transfer" | "return" | "adjustment"

export default function AdminInventoryPage() {
    const { toast } = useToast()
    const [tab, setTab] = useState<"stock" | "ledger">("stock")
    const [inventory, setInventory] = useState<any[]>([])
    const [movements, setMovements] = useState<any[]>([])
    const [products, setProducts] = useState<any[]>([])
    const [branches, setBranches] = useState<any[]>([])
    const [isAdmin, setIsAdmin] = useState(false)
    const [staffBranchId, setStaffBranchId] = useState<string | null>(null)
    const [branchFilter, setBranchFilter] = useState("all")
    const [search, setSearch] = useState("")
    const [lowStockOnly, setLowStockOnly] = useState(false)
    const [loading, setLoading] = useState(true)

    const [modalOpen, setModalOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [moveForm, setMoveForm] = useState({
        movementType: "stock_in" as MovementMode,
        branchId: "",
        targetBranchId: "",
        productId: "",
        variantId: "",
        quantity: 1,
        note: "",
    })

    const fetchInventory = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams()
            if (branchFilter !== "all") params.set("branchId", branchFilter)
            const res = await fetch(`/api/admin/inventory?${params.toString()}`)
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to load inventory")

            setInventory(data.inventory || [])
            setMovements(data.movements || [])
            setProducts(data.products || [])
            setBranches(data.branches || [])
            setIsAdmin(Boolean(data.isAdmin))
            setStaffBranchId(data.staffBranchId || null)
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchInventory()
    }, [branchFilter])

    const filteredStock = useMemo(() => {
        return inventory.filter((row) => {
            if (lowStockOnly && Number(row.quantity) > Number(row.low_stock_threshold ?? 5)) {
                return false
            }
            if (search.trim()) {
                const q = search.toLowerCase()
                const name = String(row.product?.name || "").toLowerCase()
                const sku = String(row.variant?.sku || row.product?.sku || "").toLowerCase()
                const branchName = String(row.branch?.name || "").toLowerCase()
                if (!name.includes(q) && !sku.includes(q) && !branchName.includes(q)) {
                    return false
                }
            }
            return true
        })
    }, [inventory, lowStockOnly, search])

    const selectedProduct = useMemo(
        () => products.find((p) => p.id === moveForm.productId),
        [products, moveForm.productId]
    )

    const openMovementModal = (
        mode: MovementMode,
        preset?: { branchId?: string; productId?: string; variantId?: string }
    ) => {
        const defaultBranch =
            preset?.branchId ||
            (!isAdmin && staffBranchId) ||
            (branchFilter !== "all" ? branchFilter : branches[0]?.id || "")

        const defaultProductId = preset?.productId || products[0]?.id || ""
        const prod = products.find((p) => p.id === defaultProductId)
        const defaultVariantId = preset?.variantId || prod?.variants?.[0]?.id || ""

        setMoveForm({
            movementType: mode,
            branchId: defaultBranch,
            targetBranchId: branches.find((b) => b.id !== defaultBranch)?.id || "",
            productId: defaultProductId,
            variantId: defaultVariantId,
            quantity: 1,
            note: "",
        })
        setModalOpen(true)
    }

    const handleSubmitMovement = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            const res = await fetch("/api/admin/inventory/movements", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(moveForm),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to record movement")

            toast({
                title: "Inventory updated",
                description: "Stock count updated and logged in movement history & audit trail.",
            })
            setModalOpen(false)
            fetchInventory()
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" })
        } finally {
            setSubmitting(false)
        }
    }

    const totalUnits = useMemo(
        () => filteredStock.reduce((sum, r) => sum + Number(r.quantity || 0), 0),
        [filteredStock]
    )
    const lowStockCount = useMemo(
        () =>
            filteredStock.filter(
                (r) => Number(r.quantity || 0) <= Number(r.low_stock_threshold ?? 5)
            ).length,
        [filteredStock]
    )

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">Inventory Management</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Track stock coming in, going out, transfers between branches, and exact remaining quantities per store.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button variant="luxury" onClick={() => openMovementModal("stock_in")}>
                        <ArrowDownCircle className="h-4 w-4 mr-1.5" />
                        Stock In
                    </Button>
                    <Button variant="outline" onClick={() => openMovementModal("stock_out")}>
                        <ArrowUpCircle className="h-4 w-4 mr-1.5" />
                        Stock Out
                    </Button>
                    {branches.length > 1 && (
                        <Button variant="outline" onClick={() => openMovementModal("transfer")}>
                            <ArrowLeftRight className="h-4 w-4 mr-1.5" />
                            Transfer
                        </Button>
                    )}
                </div>
            </div>

            {/* Summary KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-card border rounded-lg p-4">
                    <div className="text-xs text-muted-foreground">Tracked SKUs</div>
                    <div className="text-2xl font-semibold mt-1">{filteredStock.length}</div>
                </div>
                <div className="bg-card border rounded-lg p-4">
                    <div className="text-xs text-muted-foreground">Total Units Remaining</div>
                    <div className="text-2xl font-semibold mt-1 flex items-center gap-2">
                        <Package className="h-5 w-5 text-muted-foreground" />
                        {totalUnits}
                    </div>
                </div>
                <div className="bg-card border rounded-lg p-4">
                    <div className="text-xs text-muted-foreground">Low Stock Alerts</div>
                    <div className="text-2xl font-semibold mt-1 flex items-center gap-2 text-amber-600">
                        <AlertTriangle className="h-5 w-5" />
                        {lowStockCount}
                    </div>
                </div>
                <div className="bg-card border rounded-lg p-4">
                    <div className="text-xs text-muted-foreground">Recent Movements</div>
                    <div className="text-2xl font-semibold mt-1">{movements.length}</div>
                </div>
            </div>

            {/* Tabs & Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        variant={tab === "stock" ? "luxury" : "outline"}
                        onClick={() => setTab("stock")}
                    >
                        Current Stock ({filteredStock.length})
                    </Button>
                    <Button
                        size="sm"
                        variant={tab === "ledger" ? "luxury" : "outline"}
                        onClick={() => setTab("ledger")}
                    >
                        Movement History ({movements.length})
                    </Button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {isAdmin && (
                        <select
                            value={branchFilter}
                            onChange={(e) => setBranchFilter(e.target.value)}
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="all">All Branches</option>
                            {branches.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.name} ({b.code})
                                </option>
                            ))}
                        </select>
                    )}

                    {tab === "stock" && (
                        <>
                            <div className="relative">
                                <Search className="h-4 w-4 absolute left-2.5 top-2.5 text-muted-foreground" />
                                <Input
                                    placeholder="Search product or SKU..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-8 h-9 w-56"
                                />
                            </div>
                            <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={lowStockOnly}
                                    onChange={(e) => setLowStockOnly(e.target.checked)}
                                />
                                Low stock only
                            </label>
                        </>
                    )}

                    <Button size="sm" variant="outline" onClick={fetchInventory} disabled={loading}>
                        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                    </Button>
                </div>
            </div>

            {/* Tab 1: Current Branch Stock */}
            {tab === "stock" ? (
                <div className="bg-card border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 border-b text-left">
                                <tr>
                                    <th className="p-3 font-medium">Product &amp; Variant</th>
                                    <th className="p-3 font-medium">Branch</th>
                                    <th className="p-3 font-medium">Unit Price</th>
                                    <th className="p-3 font-medium">Remaining</th>
                                    <th className="p-3 font-medium text-right">Quick Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                            Loading inventory...
                                        </td>
                                    </tr>
                                ) : filteredStock.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                            No branch stock records yet. Click <strong>Stock In</strong> to receive items into a store.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredStock.map((row) => {
                                        const isLow =
                                            Number(row.quantity) <= Number(row.low_stock_threshold ?? 5)
                                        const price =
                                            Number(row.product?.base_price || 0) +
                                            Number(row.variant?.price_adjustment || 0)
                                        return (
                                            <tr key={row.id} className="hover:bg-muted/30">
                                                <td className="p-3">
                                                    <div className="font-medium">{row.product?.name || "Unknown"}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {[row.variant?.size, row.variant?.color, row.variant?.sku]
                                                            .filter(Boolean)
                                                            .join(" • ") || "Default variant"}
                                                    </div>
                                                </td>
                                                <td className="p-3 text-xs">
                                                    <span className="font-medium">{row.branch?.name}</span>{" "}
                                                    <span className="text-muted-foreground">({row.branch?.code})</span>
                                                </td>
                                                <td className="p-3 text-xs font-medium">
                                                    {formatCurrency(price)}
                                                </td>
                                                <td className="p-3">
                                                    <span
                                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                                            row.quantity === 0
                                                                ? "bg-red-100 text-red-800"
                                                                : isLow
                                                                ? "bg-amber-100 text-amber-800"
                                                                : "bg-green-100 text-green-800"
                                                        }`}
                                                    >
                                                        {row.quantity} in stock
                                                    </span>
                                                </td>
                                                <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            openMovementModal("stock_in", {
                                                                branchId: row.branch_id,
                                                                productId: row.product_id,
                                                                variantId: row.variant_id,
                                                            })
                                                        }
                                                    >
                                                        + In
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            openMovementModal("stock_out", {
                                                                branchId: row.branch_id,
                                                                productId: row.product_id,
                                                                variantId: row.variant_id,
                                                            })
                                                        }
                                                    >
                                                        - Out
                                                    </Button>
                                                    {branches.length > 1 && (
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                openMovementModal("transfer", {
                                                                    branchId: row.branch_id,
                                                                    productId: row.product_id,
                                                                    variantId: row.variant_id,
                                                                })
                                                            }
                                                        >
                                                            Transfer
                                                        </Button>
                                                    )}
                                                </td>
                                            </tr>
                                        )
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                /* Tab 2: Movement Ledger */
                <div className="bg-card border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 border-b text-left">
                                <tr>
                                    <th className="p-3 font-medium">Date</th>
                                    <th className="p-3 font-medium">Branch</th>
                                    <th className="p-3 font-medium">Product</th>
                                    <th className="p-3 font-medium">Type</th>
                                    <th className="p-3 font-medium">Change</th>
                                    <th className="p-3 font-medium">Remaining</th>
                                    <th className="p-3 font-medium">Note</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {movements.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center text-muted-foreground">
                                            No stock movements recorded yet.
                                        </td>
                                    </tr>
                                ) : (
                                    movements.map((m) => (
                                        <tr key={m.id}>
                                            <td className="p-3 text-xs text-muted-foreground whitespace-nowrap">
                                                {new Date(m.created_at).toLocaleString()}
                                            </td>
                                            <td className="p-3 text-xs font-medium">
                                                {m.branch?.name}
                                                {m.related_branch ? (
                                                    <span className="text-muted-foreground">
                                                        {" "}
                                                        → {m.related_branch.name}
                                                    </span>
                                                ) : null}
                                            </td>
                                            <td className="p-3 text-xs">
                                                <div className="font-medium">{m.product?.name}</div>
                                                <div className="text-muted-foreground">
                                                    {[m.variant?.size, m.variant?.color].filter(Boolean).join(" / ")}
                                                </div>
                                            </td>
                                            <td className="p-3">
                                                <span className="font-mono text-xs px-2 py-0.5 rounded bg-muted">
                                                    {m.movement_type}
                                                </span>
                                            </td>
                                            <td
                                                className={`p-3 font-semibold text-xs ${
                                                    m.quantity_change > 0 ? "text-green-700" : "text-red-700"
                                                }`}
                                            >
                                                {m.quantity_change > 0 ? `+${m.quantity_change}` : m.quantity_change}
                                            </td>
                                            <td className="p-3 text-xs text-muted-foreground">
                                                {m.quantity_before} →{" "}
                                                <strong className="text-foreground">{m.quantity_after}</strong>
                                            </td>
                                            <td className="p-3 text-xs text-muted-foreground">
                                                {m.note || "—"}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Record Movement Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <form
                        onSubmit={handleSubmitMovement}
                        className="bg-background border rounded-lg max-w-lg w-full p-6 space-y-4 shadow-xl"
                    >
                        <h2 className="font-serif text-2xl font-semibold capitalize">
                            Record {moveForm.movementType.replace("_", " ")}
                        </h2>

                        <div>
                            <Label>Movement Type</Label>
                            <select
                                value={moveForm.movementType}
                                onChange={(e) =>
                                    setMoveForm({ ...moveForm, movementType: e.target.value as MovementMode })
                                }
                                className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="stock_in">Stock In (Receive New Stock)</option>
                                <option value="return">Customer Return (Add Back)</option>
                                <option value="stock_out">Stock Out (Damaged / Removed)</option>
                                <option value="adjustment">Manual Adjustment (Deduct)</option>
                                {branches.length > 1 && (
                                    <option value="transfer">Transfer Between Branches</option>
                                )}
                            </select>
                        </div>

                        <div>
                            <Label>{moveForm.movementType === "transfer" ? "From Branch" : "Branch"}</Label>
                            <select
                                required
                                disabled={!isAdmin}
                                value={moveForm.branchId}
                                onChange={(e) => setMoveForm({ ...moveForm, branchId: e.target.value })}
                                className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm disabled:opacity-60"
                            >
                                {branches.map((b) => (
                                    <option key={b.id} value={b.id}>
                                        {b.name} ({b.code})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {moveForm.movementType === "transfer" && (
                            <div>
                                <Label>To Destination Branch</Label>
                                <select
                                    required
                                    value={moveForm.targetBranchId}
                                    onChange={(e) =>
                                        setMoveForm({ ...moveForm, targetBranchId: e.target.value })
                                    }
                                    className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="">Select destination branch...</option>
                                    {branches
                                        .filter((b) => b.id !== moveForm.branchId)
                                        .map((b) => (
                                            <option key={b.id} value={b.id}>
                                                {b.name} ({b.code})
                                            </option>
                                        ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <Label>Product</Label>
                            <select
                                required
                                value={moveForm.productId}
                                onChange={(e) => {
                                    const pid = e.target.value
                                    const p = products.find((x) => x.id === pid)
                                    setMoveForm({
                                        ...moveForm,
                                        productId: pid,
                                        variantId: p?.variants?.[0]?.id || "",
                                    })
                                }}
                                className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="">Select product...</option>
                                {products.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <Label>Variant (Size / Color)</Label>
                            <select
                                required
                                value={moveForm.variantId}
                                onChange={(e) => setMoveForm({ ...moveForm, variantId: e.target.value })}
                                className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="">Select variant...</option>
                                {(selectedProduct?.variants || []).map((v: any) => (
                                    <option key={v.id} value={v.id}>
                                        {[v.size, v.color, v.sku].filter(Boolean).join(" • ") || "Default"}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <Label>Quantity</Label>
                            <Input
                                type="number"
                                min={1}
                                required
                                value={moveForm.quantity}
                                onChange={(e) =>
                                    setMoveForm({ ...moveForm, quantity: Math.max(1, Number(e.target.value)) })
                                }
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label>Note / Reason</Label>
                            <Input
                                placeholder="e.g. New supplier delivery, damaged item, stock count..."
                                value={moveForm.note}
                                onChange={(e) => setMoveForm({ ...moveForm, note: e.target.value })}
                                className="mt-1"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t">
                            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" variant="luxury" disabled={submitting}>
                                {submitting ? "Saving..." : "Confirm Movement"}
                            </Button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    )
}
