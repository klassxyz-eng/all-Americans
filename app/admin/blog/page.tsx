import Link from "next/link"

import { Button } from "@/components/ui/button"

export default function AdminBlogPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">Blog</h1>
                    <p className="text-sm text-muted-foreground">
                        Manage posts and content.
                    </p>
                </div>
                <Button asChild variant="luxury">
                    <Link href="/admin/blog/new">Create Post</Link>
                </Button>
            </div>

            <div className="rounded-lg border bg-background p-6 space-y-2">
                <h2 className="font-medium">Coming Soon</h2>
                <p className="text-sm text-muted-foreground">
                    Editorial blog management and publishing workflows are planned for a future release.
                </p>
            </div>
        </div>
    )
}
