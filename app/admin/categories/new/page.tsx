import Link from "next/link"

import { Button } from "@/components/ui/button"
import { NewCategoryForm } from "./_components/NewCategoryForm"

export default function NewCategoryPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">New Category</h1>
                    <p className="text-sm text-muted-foreground">
                        Create a new product category.
                    </p>
                </div>
                <Button asChild variant="outline">
                    <Link href="/admin/categories">Back to Categories</Link>
                </Button>
            </div>

            <NewCategoryForm />
        </div>
    )
}