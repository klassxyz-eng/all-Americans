import Link from "next/link"

import { Button } from "@/components/ui/button"
import { CategoriesTable } from "./_components/CategoriesTable"

export default function AdminCategoriesPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">Categories</h1>
                    <p className="text-sm text-muted-foreground">
                        Manage product categories and organization.
                    </p>
                </div>
                <Button asChild variant="luxury">
                    <Link href="/admin/categories/new">Add Category</Link>
                </Button>
            </div>

            <CategoriesTable />
        </div>
    )
}