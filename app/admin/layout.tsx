import { AdminShell } from "@/components/admin/AdminShell"
import { Toaster } from "@/components/ui/toaster"
import type { Metadata } from "next"

export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
}

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <>
            <AdminShell>{children}</AdminShell>
            <Toaster />
        </>
    )
}
