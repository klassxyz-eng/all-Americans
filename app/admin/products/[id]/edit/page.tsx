"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft, ChevronRight } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { EditProductForm } from "@/app/admin/products/[id]/edit/_components/EditProductForm"

type NavigationData = {
    current: { id: string; name: string }
    previous: { id: string; name: string } | null
    next: { id: string; name: string } | null
}

export default function AdminEditProductPage({
    params,
}: {
    params: { id: string }
}) {
    const router = useRouter()
    const [navigation, setNavigation] = React.useState<NavigationData | null>(null)
    const [loadingNav, setLoadingNav] = React.useState(true)

    React.useEffect(() => {
        async function loadNavigation() {
            try {
                const res = await fetch(`/api/admin/products/${params.id}/navigation`)
                if (res.ok) {
                    const data = await res.json()
                    setNavigation(data)
                }
            } catch (error) {
                console.error("Failed to load navigation:", error)
            } finally {
                setLoadingNav(false)
            }
        }

        loadNavigation()
    }, [params.id])

    const navigateToProduct = (productId: string) => {
        router.push(`/admin/products/${productId}/edit`)
    }

    // Keyboard navigation
    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!navigation) return
            
            // Only handle if no input is focused
            if (document.activeElement?.tagName === 'INPUT' || 
                document.activeElement?.tagName === 'TEXTAREA') {
                return
            }

            if (e.key === 'ArrowLeft' && navigation.previous) {
                e.preventDefault()
                navigateToProduct(navigation.previous.id)
            } else if (e.key === 'ArrowRight' && navigation.next) {
                e.preventDefault()
                navigateToProduct(navigation.next.id)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [navigation])

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className="font-serif text-3xl font-semibold">Edit Product</h1>
                        <p className="text-sm text-muted-foreground">
                            {navigation?.current.name || `ID: ${params.id}`}
                        </p>
                    </div>
                    
                    {/* Navigation Controls */}
                    {!loadingNav && navigation && (
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => navigation.previous && navigateToProduct(navigation.previous.id)}
                                disabled={!navigation.previous}
                                title={navigation.previous ? `Previous: ${navigation.previous.name}` : "No previous product"}
                            >
                                <ChevronLeft className="h-4 w-4" />
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => navigation.next && navigateToProduct(navigation.next.id)}
                                disabled={!navigation.next}
                                title={navigation.next ? `Next: ${navigation.next.name}` : "No next product"}
                            >
                                Next
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                </div>
                
                <Button asChild variant="outline">
                    <Link href="/admin/products">Back to Products</Link>
                </Button>
            </div>

            {/* Navigation hint */}
            {!loadingNav && navigation && (
                <div className="text-xs text-muted-foreground">
                    Use arrow keys (← →) or buttons to navigate between products
                </div>
            )}

            <EditProductForm productId={params.id} />
        </div>
    )
}
