import Link from "next/link"

import { Button } from "@/components/ui/button"
import { ProductsTable } from "@/app/admin/products/_components/ProductsTable"

interface AdminProductsPageProps {
    searchParams?: { categoryId?: string; categoryName?: string }
}

export default function AdminProductsPage({ searchParams }: AdminProductsPageProps) {
    const categoryId = searchParams?.categoryId || ""
    const categoryName = searchParams?.categoryName || ""

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">
                        {categoryName ? `${categoryName} Products` : "Products"}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {categoryName
                            ? `Viewing all products in the "${categoryName}" category.`
                            : "Manage your catalog."}
                    </p>
                </div>
                <Button asChild variant="luxury">
                    <Link href="/admin/products/new">Add New Product</Link>
                </Button>
            </div>

            <ProductsTable initialCategoryId={categoryId} initialCategoryName={categoryName} />
        </div>
    )
}
