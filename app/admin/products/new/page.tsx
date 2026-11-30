import Link from "next/link"

import { Button } from "@/components/ui/button"
import { NewProductForm } from "@/app/admin/products/new/_components/NewProductForm"

export default function AdminNewProductPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">Add Product</h1>
                    <p className="text-sm text-muted-foreground">
                        Create a new product.
                    </p>
                </div>
                <Button asChild variant="outline">
                    <Link href="/admin/products">Back to Products</Link>
                </Button>
            </div>

            <NewProductForm />
        </div>
    )
}
