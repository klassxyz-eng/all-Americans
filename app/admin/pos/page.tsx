"use client"

import { useEffect, useMemo, useState } from "react"
import { Minus, Plus, Search, ShoppingBag, Trash2, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { formatCurrency } from "@/lib/utils"

interface PosCartItem {
    productId: string
    variantId: string
    name: string
    variantLabel: string
    unitPrice: number
    maxQty: number
    quantity: number
}

export default function AdminPosPage() {
    const { toast } = useToast()
    const [inventory, setInventory] = useState<any[]>([])
    const [branches, setBranches] = useState<any[]>([])
    const [isAdmin, setIsAdmin] = useState(false)
    const [selectedBranchId, setSelectedBranchId] = useState("")
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(true)

    const [cart, setCart] = useState<PosCartItem[]>([])
    const [customerName, setCustomerName] = useState("")
    const [customerPhone, setCustomerPhone] = useState("")
    const [customerEmail, setCustomerEmail] = useState("")
    const [paymentMethod, setPaymentMethod] = useState("cash")
    const [note, setNote] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [lastReceipt, setLastReceipt] = useState<{ orderNumber: string; total: number } | null>(null)

    const loadBranchStock = async (branchIdParam?: string) => {
        setLoading(true)
        try {
            const q = branchIdParam ? `?branchId=${encodeURIComponent(branchIdParam)}` : ""
            const res = await fetch(`/api/admin/inventory${q}`)
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to load branch stock")

            setInventory((data.inventory || []).filter((r: any) => Number(r.quantity) > 0))
            setBranches(data.branches || [])
            setIsAdmin(Boolean(data.isAdmin))

            if (!branchIdParam) {
                const initialBranch =
                    data.staffBranchId || data.branches?.[0]?.id || ""
                setSelectedBranchId(initialBranch)
            }
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadBranchStock()
    }, [])

    const handleBranchChange = (newBranchId: string) => {
        setSelectedBranchId(newBranchId)
        setCart([])
        loadBranchStock(newBranchId)
    }

    const filteredItems = useMemo(() => {
        return inventory.filter((row) => {
            if (selectedBranchId && row.branch_id !== selectedBranchId) return false
            if (search.trim()) {
                const q = search.toLowerCase()
                const name = String(row.product?.name || "").toLowerCase()
                const sku = String(row.variant?.sku || row.product?.sku || "").toLowerCase()
                return name.includes(q) || sku.includes(q)
            }
            return true
        })
    }, [inventory, selectedBranchId, search])

    const addToCart = (row: any) => {
        const unitPrice =
            Number(row.product?.base_price || 0) + Number(row.variant?.price_adjustment || 0)
        const variantLabel =
            [row.variant?.size, row.variant?.color].filter(Boolean).join(" / ") || "Default"

        setCart((prev) => {
            const existing = prev.find((i) => i.variantId === row.variant_id)
            if (existing) {
                if (existing.quantity >= Number(row.quantity)) {
                    toast({
                        title: "Max branch stock reached",
                        description: `Only ${row.quantity} available in this branch.`,
                        variant: "destructive",
                    })
                    return prev
                }
                return prev.map((i) =>
                    i.variantId === row.variant_id ? { ...i, quantity: i.quantity + 1 } : i
                )
            }
            return [
                ...prev,
                {
                    productId: row.product_id,
                    variantId: row.variant_id,
                    name: row.product?.name || "Product",
                    variantLabel,
                    unitPrice,
                    maxQty: Number(row.quantity),
                    quantity: 1,
                },
            ]
        })
    }

    const updateCartQty = (variantId: string, delta: number) => {
        setCart((prev) =>
            prev
                .map((i) => {
                    if (i.variantId !== variantId) return i
                    const next = i.quantity + delta
                    if (next > i.maxQty) return i
                    return { ...i, quantity: next }
                })
                .filter((i) => i.quantity > 0)
        )
    }

    const total = useMemo(
        () => cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
        [cart]
    )

    const completeSale = async (e: React.FormEvent) => {
        e.preventDefault()
        if (cart.length === 0) return

        setSubmitting(true)
        try {
            const res = await fetch("/api/admin/pos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    branchId: selectedBranchId,
                    customerName: customerName || "Walk-in Customer",
                    customerPhone,
                    customerEmail,
                    paymentMethod,
                    note,
                    items: cart.map((c) => ({
                        productId: c.productId,
                        variantId: c.variantId,
                        quantity: c.quantity,
                    })),
                }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to complete sale")

            setLastReceipt({
                orderNumber: data.order.order_number,
                total: Number(data.order.total),
            })
            toast({
                title: "Walk-in sale recorded!",
                description: `Order ${data.order.order_number} completed and branch stock deducted.`,
            })
            setCart([])
            setCustomerName("")
            setCustomerPhone("")
            setCustomerEmail("")
            setNote("")
            loadBranchStock(selectedBranchId)
        } catch (err: any) {
            toast({ title: "Sale failed", description: err.message, variant: "destructive" })
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">Walk-in Sales (POS)</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Record counter sales for walk-in customers. Stock is deducted immediately from this branch.
                    </p>
                </div>

                {isAdmin && branches.length > 0 && (
                    <div className="flex items-center gap-2">
                        <Label className="text-xs text-muted-foreground">Selling from:</Label>
                        <select
                            value={selectedBranchId}
                            onChange={(e) => handleBranchChange(e.target.value)}
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                        >
                            {branches.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.name} ({b.code})
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {lastReceipt && (
                <div className="bg-green-50 border border-green-200 text-green-900 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                        <div>
                            <div className="font-semibold text-sm">
                                Sale Completed — Receipt #{lastReceipt.orderNumber}
                            </div>
                            <div className="text-xs">
                                Total Paid: <strong>{formatCurrency(lastReceipt.total)}</strong> (branch inventory updated)
                            </div>
                        </div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setLastReceipt(null)}>
                        Dismiss
                    </Button>
                </div>
            )}

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Left: Available Branch Products */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="relative">
                        <Search className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
                        <Input
                            placeholder="Search available items in this branch by name or SKU..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    {loading ? (
                        <div className="p-12 text-center text-muted-foreground border rounded-lg bg-card">
                            Loading branch stock...
                        </div>
                    ) : filteredItems.length === 0 ? (
                        <div className="p-12 text-center text-muted-foreground border rounded-lg bg-card">
                            No items in stock for this branch yet. Receive stock in <strong>Inventory</strong> first.
                        </div>
                    ) : (
                        <div className="grid sm:grid-cols-2 gap-3">
                            {filteredItems.map((row) => {
                                const unitPrice =
                                    Number(row.product?.base_price || 0) +
                                    Number(row.variant?.price_adjustment || 0)
                                return (
                                    <div
                                        key={row.id}
                                        className="bg-card border rounded-lg p-4 flex flex-col justify-between gap-3"
                                    >
                                        <div>
                                            <div className="font-medium leading-tight">
                                                {row.product?.name}
                                            </div>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                {[row.variant?.size, row.variant?.color]
                                                    .filter(Boolean)
                                                    .join(" • ") || "Default"}
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between pt-2 border-t">
                                            <div>
                                                <div className="font-semibold text-sm">
                                                    {formatCurrency(unitPrice)}
                                                </div>
                                                <div className="text-[11px] text-muted-foreground">
                                                    {row.quantity} left
                                                </div>
                                            </div>
                                            <Button size="sm" variant="luxury" onClick={() => addToCart(row)}>
                                                <Plus className="h-3.5 w-3.5 mr-1" />
                                                Add
                                            </Button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>

                {/* Right: Active Counter Checkout */}
                <form
                    onSubmit={completeSale}
                    className="bg-card border rounded-lg p-5 space-y-4 h-fit sticky top-6"
                >
                    <h2 className="font-semibold text-lg flex items-center gap-2">
                        <ShoppingBag className="h-5 w-5" />
                        Current Sale ({cart.reduce((s, i) => s + i.quantity, 0)})
                    </h2>

                    {cart.length === 0 ? (
                        <p className="text-xs text-muted-foreground py-6 text-center border rounded-md">
                            Tap items on the left to add them to this sale.
                        </p>
                    ) : (
                        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                            {cart.map((item) => (
                                <div
                                    key={item.variantId}
                                    className="flex items-center justify-between gap-2 pb-2 border-b text-xs"
                                >
                                    <div className="flex-1">
                                        <div className="font-medium">{item.name}</div>
                                        <div className="text-muted-foreground">
                                            {item.variantLabel} • {formatCurrency(item.unitPrice)}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => updateCartQty(item.variantId, -1)}
                                            className="p-1 border rounded hover:bg-muted"
                                        >
                                            <Minus className="h-3 w-3" />
                                        </button>
                                        <span className="w-6 text-center font-medium">
                                            {item.quantity}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => updateCartQty(item.variantId, 1)}
                                            className="p-1 border rounded hover:bg-muted"
                                        >
                                            <Plus className="h-3 w-3" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => updateCartQty(item.variantId, -item.quantity)}
                                            className="p-1 text-red-600 hover:bg-red-50 rounded ml-1"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="space-y-3 pt-2 border-t">
                        <div>
                            <Label className="text-xs">Customer Name</Label>
                            <Input
                                placeholder="Walk-in Customer"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                className="mt-1 h-9 text-sm"
                            />
                        </div>
                        <div>
                            <Label className="text-xs">Phone (+232)</Label>
                            <Input
                                placeholder="+232 76 000 000"
                                value={customerPhone}
                                onChange={(e) => setCustomerPhone(e.target.value)}
                                className="mt-1 h-9 text-sm"
                            />
                        </div>
                        <div>
                            <Label className="text-xs">Payment Method</Label>
                            <select
                                value={paymentMethod}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="cash">Cash (NLe)</option>
                                <option value="orange_money">Orange Money</option>
                                <option value="afrimoney">Afrimoney</option>
                                <option value="monime">Monime</option>
                                <option value="card">Card</option>
                            </select>
                        </div>
                        <div>
                            <Label className="text-xs">Note (optional)</Label>
                            <Input
                                placeholder="Receipt reference / note"
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                className="mt-1 h-9 text-sm"
                            />
                        </div>
                    </div>

                    <div className="pt-3 border-t flex items-center justify-between text-base font-semibold">
                        <span>Total</span>
                        <span>{formatCurrency(total)}</span>
                    </div>

                    <Button
                        type="submit"
                        variant="luxury"
                        size="lg"
                        className="w-full"
                        disabled={cart.length === 0 || submitting}
                    >
                        {submitting ? "Recording Sale..." : "Complete Walk-in Sale"}
                    </Button>
                </form>
            </div>
        </div>
    )
}
