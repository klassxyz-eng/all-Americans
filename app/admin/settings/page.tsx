import Link from "next/link"

import { Button } from "@/components/ui/button"

export default function AdminSettingsPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">Settings</h1>
                    <p className="text-sm text-muted-foreground">
                        Configure store settings.
                    </p>
                </div>
                <Button asChild variant="outline">
                    <Link href="/admin/dashboard">Back to Dashboard</Link>
                </Button>
            </div>

            <div className="rounded-lg border bg-background p-6 space-y-2">
                <h2 className="font-medium">Coming Soon</h2>
                <p className="text-sm text-muted-foreground">
                    Store configuration controls (General, Shipping, Payments, Email, and Tax) are currently managed via environment variables and will be editable here in a future release.
                </p>
            </div>
        </div>
    )
}
