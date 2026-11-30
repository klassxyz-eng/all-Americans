import Link from "next/link"

import { Button } from "@/components/ui/button"

export default function AdminNewBlogPostPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">New Blog Post</h1>
                    <p className="text-sm text-muted-foreground">
                        Draft and publish content.
                    </p>
                </div>
                <Button asChild variant="outline">
                    <Link href="/admin/blog">Back to Blog</Link>
                </Button>
            </div>

            <div className="rounded-lg border bg-background p-4">
                <p className="text-sm text-muted-foreground">
                    Rich text editor + image uploads will be implemented next.
                </p>
            </div>
        </div>
    )
}
