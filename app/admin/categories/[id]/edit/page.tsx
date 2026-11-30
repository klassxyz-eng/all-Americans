import Link from "next/link"

import { Button } from "@/components/ui/button"
import { EditCategoryForm } from "./_components/EditCategoryForm"

export default function AdminEditCategoryPage({
    params,
}: {
    params: { id: string }
}) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">Edit Category</h1>
                    <p className="text-sm text-muted-foreground">ID: {params.id}</p>
                </div>
                <Button asChild variant="outline">
                    <Link href="/admin/categories">Back to Categories</Link>
                </Button>
            </div>

            <EditCategoryForm categoryId={params.id} />
        </div>
    )
}