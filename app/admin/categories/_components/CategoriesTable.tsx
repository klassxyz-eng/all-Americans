"use client"

import * as React from "react"
import Link from "next/link"
import { Package, Pencil, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SafeImage } from "@/components/ui/safe-image"
import { useToast } from "@/components/ui/use-toast"

type Category = {
    id: string
    name: string
    slug: string
    description: string | null
    parent_id: string | null
    display_order: number | null
    is_active: boolean | null
    image_url: string | null
    product_count?: number
    active_product_count?: number
}

export function CategoriesTable() {
    const { toast } = useToast()
    const [categories, setCategories] = React.useState<Category[]>([])
    const [loading, setLoading] = React.useState(true)
    const [error, setError] = React.useState<string | null>(null)

    React.useEffect(() => {
        async function loadCategories() {
            try {
                const res = await fetch("/api/admin/categories?includeInactive=true")
                const body = await res.json()
                
                if (!res.ok) {
                    throw new Error(body?.error || "Failed to load categories")
                }
                
                setCategories(body.categories || [])
            } catch (e: any) {
                setError(e?.message || "Failed to load categories")
            } finally {
                setLoading(false)
            }
        }

        loadCategories()
    }, [])

    async function deleteCategory(id: string, name: string) {
        if (!confirm(`Delete category "${name}"? This cannot be undone.`)) return

        try {
            const res = await fetch(`/api/admin/categories/${id}`, { 
                method: "DELETE" 
            })

            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || "Failed to delete category")
            }

            setCategories(categories.filter(c => c.id !== id))
            
            toast({
                title: "Category deleted",
                description: `Category "${name}" has been deleted.`,
            })
        } catch (e: any) {
            toast({
                title: "Error",
                description: e?.message || "Failed to delete category",
                variant: "destructive",
            })
        }
    }

    if (loading) {
        return (
            <div className="rounded-lg border bg-background p-4">
                <p className="text-sm text-muted-foreground">Loading categories...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="rounded-lg border bg-background p-4">
                <p className="text-sm text-red-600">{error}</p>
            </div>
        )
    }

    return (
        <div className="rounded-lg border bg-background overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="text-muted-foreground">
                        <tr className="border-b">
                            <th className="py-3 px-4 text-left font-medium">Image</th>
                            <th className="py-3 px-4 text-left font-medium">Name</th>
                            <th className="py-3 px-4 text-center font-medium">Products</th>
                            <th className="py-3 px-4 text-left font-medium">Slug</th>
                            <th className="py-3 px-4 text-left font-medium">Parent</th>
                            <th className="py-3 px-4 text-center font-medium">Order</th>
                            <th className="py-3 px-4 text-left font-medium">Status</th>
                            <th className="py-3 px-4 text-right font-medium">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.length === 0 ? (
                            <tr>
                                <td className="py-8 px-4 text-muted-foreground text-center" colSpan={8}>
                                    No categories found. Create your first category to get started.
                                </td>
                            </tr>
                        ) : (
                            categories.map((category) => {
                                // Find parent category name
                                const parentCategory = categories.find(c => c.id === category.parent_id)
                                const productCount = category.product_count ?? 0
                                const productsHref = `/admin/products?categoryId=${category.id}&categoryName=${encodeURIComponent(category.name)}`
                                
                                return (
                                    <tr key={category.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                                        <td className="py-3 px-4">
                                            <Link href={productsHref} className="block relative h-10 w-10 overflow-hidden rounded bg-muted">
                                                {category.image_url ? (
                                                    <SafeImage
                                                        src={category.image_url}
                                                        alt={category.name}
                                                        fill
                                                        sizes="40px"
                                                        className="object-cover"
                                                    />
                                                ) : null}
                                            </Link>
                                        </td>
                                        <td className="py-3 px-4">
                                            <Link href={productsHref} className="font-medium hover:underline">
                                                {category.name}
                                            </Link>
                                            {category.description && (
                                                <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                                    {category.description}
                                                </div>
                                            )}
                                        </td>
                                        <td className="py-3 px-4 text-center whitespace-nowrap">
                                            <Link
                                                href={productsHref}
                                                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium hover:bg-accent transition-colors"
                                                title={`View products in ${category.name}`}
                                            >
                                                <Package className="h-3.5 w-3.5 text-muted-foreground" />
                                                <span>
                                                    {productCount} {productCount === 1 ? "product" : "products"}
                                                </span>
                                            </Link>
                                        </td>
                                        <td className="py-3 px-4 text-muted-foreground">
                                            {category.slug}
                                        </td>
                                        <td className="py-3 px-4 text-muted-foreground">
                                            {parentCategory ? parentCategory.name : "—"}
                                        </td>
                                        <td className="py-3 px-4 text-center text-muted-foreground">
                                            {category.display_order || 0}
                                        </td>
                                        <td className="py-3 px-4">
                                            <Badge variant={category.is_active ? "default" : "secondary"}>
                                                {category.is_active ? "Active" : "Inactive"}
                                            </Badge>
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    asChild
                                                >
                                                    <Link href={`/admin/categories/${category.id}/edit`}>
                                                        <Pencil className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => deleteCategory(category.id, category.name)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}