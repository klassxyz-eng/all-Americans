"use client"

import Link from "next/link"
import * as React from "react"
import { Pencil, Search, Trash2, MoreHorizontal, CheckSquare, Square, X, ArrowLeft } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SafeImage } from "@/components/ui/safe-image"
import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"

type ProductRow = {
    id: string
    name: string
    slug: string
    sku: string | null
    basePrice: number
    stock: number
    status: "active" | "draft"
    createdAt: string | null
    imageUrl: string | null
}

type ProductsResponse = {
    items: ProductRow[]
    page: number
    pageSize: number
    total: number
}

function currency(n: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(n)
}

interface ProductsTableProps {
    initialCategoryId?: string
    initialCategoryName?: string
}

export function ProductsTable({ initialCategoryId = "", initialCategoryName = "" }: ProductsTableProps) {
    const { toast } = useToast()
    
    const [q, setQ] = React.useState("")
    const [debouncedQ, setDebouncedQ] = React.useState("")
    const [status, setStatus] = React.useState<"" | "active" | "draft">("")
    const [categoryId, setCategoryId] = React.useState(initialCategoryId)
    const [categoryName, setCategoryName] = React.useState(initialCategoryName)
    const [sort, setSort] = React.useState<"created_at" | "name" | "price">("created_at")
    const [order, setOrder] = React.useState<"asc" | "desc">("desc")
    const [page, setPage] = React.useState(1)
    const [pageSize] = React.useState(20)

    React.useEffect(() => {
        setCategoryId(initialCategoryId)
        setCategoryName(initialCategoryName)
    }, [initialCategoryId, initialCategoryName])

    // Debug page changes
    React.useEffect(() => {
        console.log('Page state changed to:', page)
    }, [page])

    const [data, setData] = React.useState<ProductsResponse | null>(null)
    const [loading, setLoading] = React.useState(false)
    const [error, setError] = React.useState<string | null>(null)

    // Bulk operations state
    const [selectedProducts, setSelectedProducts] = React.useState<Set<string>>(new Set())
    const [bulkLoading, setBulkLoading] = React.useState(false)

    React.useEffect(() => {
        const t = window.setTimeout(() => setDebouncedQ(q.trim()), 250)
        return () => window.clearTimeout(t)
    }, [q])

    React.useEffect(() => {
        setPage(1)
    }, [debouncedQ, status, categoryId, sort, order])

    const fetchProducts = React.useCallback(async () => {
        setLoading(true)
        setError(null)

        const params = new URLSearchParams()
        params.set("page", String(page))
        params.set("pageSize", String(pageSize))
        if (debouncedQ) params.set("q", debouncedQ)
        if (status) params.set("status", status)
        if (categoryId) params.set("categoryId", categoryId)
        params.set("sort", sort)
        params.set("order", order)
        
        // Add cache busting parameter
        params.set("t", String(Date.now()))

        const url = `/api/admin/products?${params.toString()}`
        console.log('Fetching products with URL:', url)
        console.log('Current page state:', page)

        const res = await fetch(url, {
            cache: 'no-store',
            headers: {
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0'
            }
        })
        if (!res.ok) {
            const body = await res.json().catch(() => ({}))
            throw new Error(body?.error || "Failed to fetch products")
        }

        const json = (await res.json()) as ProductsResponse
        console.log('API Response:', json)
        setData(json)
        setLoading(false)
    }, [page, pageSize, debouncedQ, status, categoryId, sort, order])

    React.useEffect(() => {
        fetchProducts().catch((e: any) => {
            setError(e?.message || "Failed to fetch products")
            setLoading(false)
        })
    }, [fetchProducts])

    // Auto-refresh when page becomes visible (user returns from creating product)
    React.useEffect(() => {
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                fetchProducts().catch(() => {})
            }
        }

        const handleFocus = () => {
            fetchProducts().catch(() => {})
        }

        document.addEventListener('visibilitychange', handleVisibilityChange)
        window.addEventListener('focus', handleFocus)

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange)
            window.removeEventListener('focus', handleFocus)
        }
    }, [fetchProducts])

    const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1

    async function onDelete(id: string) {
        if (!confirm("Delete this product? This cannot be undone.")) return

        const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" })
        if (!res.ok) {
            const body = await res.json().catch(() => ({}))
            alert(body?.error || "Failed to delete")
            return
        }

        fetchProducts().catch(() => {})
    }

    // Bulk operations functions
    function toggleProductSelection(productId: string) {
        const newSelected = new Set(selectedProducts)
        if (newSelected.has(productId)) {
            newSelected.delete(productId)
        } else {
            newSelected.add(productId)
        }
        setSelectedProducts(newSelected)
    }

    function toggleSelectAll() {
        if (!data?.items) return
        
        if (selectedProducts.size === data.items.length) {
            setSelectedProducts(new Set())
        } else {
            setSelectedProducts(new Set(data.items.map(item => item.id)))
        }
    }

    async function performBulkAction(action: string, categoryId?: string) {
        if (selectedProducts.size === 0) {
            toast({
                title: "No products selected",
                description: "Please select products to perform bulk actions.",
                variant: "destructive",
            })
            return
        }

        const actionNames: Record<string, string> = {
            activate: "activate",
            deactivate: "deactivate", 
            feature: "mark as featured",
            unfeature: "remove from featured",
            mark_new_arrival: "mark as new arrival",
            unmark_new_arrival: "remove from new arrivals",
            mark_best_seller: "mark as best seller",
            unmark_best_seller: "remove from best sellers",
            delete: "delete",
            update_category: "update category",
        }

        const actionName = actionNames[action] || action
        const count = selectedProducts.size

        if (!confirm(`${actionName} ${count} selected product${count > 1 ? 's' : ''}?`)) {
            return
        }

        setBulkLoading(true)

        try {
            const payload: any = {
                action,
                productIds: Array.from(selectedProducts),
            }

            if (action === "update_category" && categoryId) {
                payload.categoryId = categoryId
            }

            const res = await fetch("/api/admin/products/bulk", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            })

            const body = await res.json().catch(() => ({}))
            if (!res.ok) {
                throw new Error(body?.error || `Failed to ${actionName}`)
            }

            toast({
                title: "Bulk action completed",
                description: `Successfully ${actionName} ${count} product${count > 1 ? 's' : ''}.`,
            })

            setSelectedProducts(new Set())
            fetchProducts()
        } catch (e: any) {
            toast({
                title: "Error",
                description: e?.message || `Failed to ${actionName}`,
                variant: "destructive",
            })
        } finally {
            setBulkLoading(false)
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-md">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Search by name or SKU"
                        className="pl-9"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fetchProducts()}
                        disabled={loading}
                        title="Refresh products list"
                    >
                        {loading ? "Loading..." : "Refresh"}
                    </Button>
                    
                    <Button
                        type="button"
                        variant={status === "" ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => setStatus("")}
                    >
                        All
                    </Button>
                    <Button
                        type="button"
                        variant={status === "active" ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => setStatus("active")}
                    >
                        Active
                    </Button>
                    <Button
                        type="button"
                        variant={status === "draft" ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => setStatus("draft")}
                    >
                        Draft
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setSort("created_at")
                            setOrder("desc")
                        }}
                    >
                        Latest
                    </Button>
                    <Button
                        type="button"
                        variant={sort === "name" ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => {
                            setSort("name")
                            setOrder("asc")
                        }}
                    >
                        Name
                    </Button>
                    <Button
                        type="button"
                        variant={sort === "price" ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => {
                            setSort("price")
                            setOrder(order === "asc" ? "desc" : "asc")
                        }}
                    >
                        Price
                    </Button>
                </div>
            </div>

            {/* Category Filter Banner */}
            {categoryId && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/50 px-4 py-2.5 text-sm">
                    <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Category:</span>
                        <Badge variant="default">{categoryName || "Selected Category"}</Badge>
                        {data && (
                            <span className="text-xs text-muted-foreground">
                                ({data.total} {data.total === 1 ? "product" : "products"})
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <Button asChild size="sm" variant="ghost">
                            <Link href="/admin/categories">
                                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                                Back to Categories
                            </Link>
                        </Button>
                        <Button
                            asChild
                            size="sm"
                            variant="outline"
                            onClick={() => {
                                setCategoryId("")
                                setCategoryName("")
                            }}
                        >
                            <Link href="/admin/products">
                                <X className="mr-1 h-3.5 w-3.5" />
                                Clear Filter
                            </Link>
                        </Button>
                    </div>
                </div>
            )}

            {/* Bulk Actions Bar */}
            {selectedProducts.size > 0 && (
                <div className="flex items-center justify-between rounded-lg border bg-muted/50 p-3">
                    <div className="text-sm">
                        {selectedProducts.size} product{selectedProducts.size > 1 ? 's' : ''} selected
                    </div>
                    <div className="flex items-center gap-2">
                        <Select onValueChange={(action) => {
                            if (action && action !== "placeholder") {
                                performBulkAction(action)
                            }
                        }}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Bulk actions" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="activate">Activate</SelectItem>
                                <SelectItem value="deactivate">Deactivate</SelectItem>
                                <SelectItem value="feature">Mark Featured</SelectItem>
                                <SelectItem value="unfeature">Remove Featured</SelectItem>
                                <SelectItem value="mark_new_arrival">Mark New Arrival</SelectItem>
                                <SelectItem value="unmark_new_arrival">Remove New Arrival</SelectItem>
                                <SelectItem value="mark_best_seller">Mark Best Seller</SelectItem>
                                <SelectItem value="unmark_best_seller">Remove Best Seller</SelectItem>
                                <SelectItem value="delete">Delete</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedProducts(new Set())}
                            disabled={bulkLoading}
                        >
                            Clear
                        </Button>
                    </div>
                </div>
            )}

            <div className="rounded-lg border bg-background overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="text-muted-foreground">
                            <tr className="border-b">
                                <th className="py-3 px-4 text-left font-medium">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={toggleSelectAll}
                                        className="h-6 w-6 p-0"
                                    >
                                        {selectedProducts.size === data?.items?.length && data?.items?.length > 0 ? (
                                            <CheckSquare className="h-4 w-4" />
                                        ) : (
                                            <Square className="h-4 w-4" />
                                        )}
                                    </Button>
                                </th>
                                <th className="py-3 px-4 text-left font-medium">Image</th>
                                <th className="py-3 px-4 text-left font-medium">Name</th>
                                <th className="py-3 px-4 text-left font-medium">SKU</th>
                                <th className="py-3 px-4 text-right font-medium">Price</th>
                                <th className="py-3 px-4 text-right font-medium">Stock</th>
                                <th className="py-3 px-4 text-left font-medium">Status</th>
                                <th className="py-3 px-4 text-right font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr>
                                    <td className="py-8 px-4 text-muted-foreground" colSpan={8}>
                                        Loading...
                                    </td>
                                </tr>
                            )}
                            {!loading && error && (
                                <tr>
                                    <td className="py-8 px-4 text-red-600" colSpan={8}>
                                        {error}
                                    </td>
                                </tr>
                            )}
                            {!loading && !error && (data?.items?.length ?? 0) === 0 && (
                                <tr>
                                    <td className="py-8 px-4 text-muted-foreground" colSpan={8}>
                                        No products found.
                                    </td>
                                </tr>
                            )}

                            {!loading && !error &&
                                (data?.items ?? []).map((p) => (
                                    <tr key={p.id} className="border-b last:border-b-0">
                                        <td className="py-3 px-4">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => toggleProductSelection(p.id)}
                                                className="h-6 w-6 p-0"
                                            >
                                                {selectedProducts.has(p.id) ? (
                                                    <CheckSquare className="h-4 w-4" />
                                                ) : (
                                                    <Square className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="relative h-12 w-10 overflow-hidden rounded bg-muted">
                                                {p.imageUrl ? (
                                                    <SafeImage
                                                        src={p.imageUrl}
                                                        alt={p.name}
                                                        fill
                                                        sizes="40px"
                                                        className="object-cover"
                                                    />
                                                ) : null}
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="font-medium leading-tight">
                                                {p.name}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                <Link
                                                    href={`/products/${p.slug}`}
                                                    className="hover:underline"
                                                    target="_blank"
                                                >
                                                    View
                                                </Link>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 text-muted-foreground">
                                            {p.sku || "—"}
                                        </td>
                                        <td className="py-3 px-4 text-right">
                                            {currency(p.basePrice)}
                                        </td>
                                        <td className="py-3 px-4 text-right">
                                            <span
                                                className={cn(
                                                    "font-medium",
                                                    p.stock < 5 && "text-red-600"
                                                )}
                                            >
                                                {p.stock}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4">
                                            <Badge
                                                variant={p.status === "active" ? "secondary" : "outline"}
                                            >
                                                {p.status}
                                            </Badge>
                                        </td>
                                        <td className="py-3 px-4 text-right">
                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                                className="mr-2"
                                            >
                                                <Link href={`/admin/products/${p.id}/edit`}>
                                                    <Pencil className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => onDelete(p.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex items-center justify-between gap-3 border-t px-4 py-3">
                    <div className="text-xs text-muted-foreground">
                        {data ? (
                            <span>
                                Page {data.page} of {totalPages} ({data.total} total)
                            </span>
                        ) : (
                            <span>—</span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={!data || page <= 1 || loading}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                        >
                            Previous
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={!data || page >= totalPages || loading || totalPages <= 1}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
