import type { Metadata } from "next"
import Link from "next/link"
import { SafeImage } from "@/components/ui/safe-image"
import { createPublicClient } from "@/lib/supabase/server"

export const revalidate = 60

export const metadata: Metadata = {
    title: "Shop by Category",
    description:
        "Browse All American Boutique collections by category. Dresses, jumpsuits, evening wear, wedding dresses, tops, bottoms, suits, and accessories.",
    alternates: {
        canonical: "https://allamericanboutique.com/categories",
    },
    openGraph: {
        title: "Shop by Category | All American Boutique",
        description:
            "Browse All American Boutique collections by category — dresses, jumpsuits, evening wear, and more.",
        url: "https://allamericanboutique.com/categories",
    },
}

type Category = {
    id: string
    name: string
    slug: string
    description: string | null
    image_url: string | null
    display_order: number | null
    parent_id?: string | null
    children?: Category[]
}

async function getCategories(): Promise<Category[]> {
    try {
        const supabase = createPublicClient()
        const { data, error } = await (supabase as any)
            .from("categories")
            .select("id, name, slug, description, image_url, display_order, parent_id")
            .eq("is_active", true)
            .order("display_order", { ascending: true })
            .order("name", { ascending: true })

        if (error || !data) {
            console.error("Error fetching categories:", error)
            return []
        }

        const all = data as Category[]
        const topLevel = all.filter((c) => !c.parent_id)
        return topLevel.map((parent) => ({
            ...parent,
            children: all.filter((child) => child.parent_id === parent.id),
        }))
    } catch (error) {
        console.error("Error fetching categories:", error)
        return []
    }
}

export default async function CategoriesPage() {
    const categories = await getCategories()

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="text-center mb-12">
                <h1 className="font-serif text-4xl font-semibold mb-4">Shop by Category</h1>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                    Explore our curated collections designed for the modern woman
                </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {categories.map((category) => (
                    <div key={category.id} className="group">
                        <Link href={`/products?category=${category.slug}`} className="block">
                            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted mb-4">
                                {category.image_url ? (
                                    <SafeImage
                                        src={category.image_url}
                                        alt={category.name}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        className="object-cover transition-transform group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-muted-foreground">
                                        <span className="text-2xl font-serif">{category.name}</span>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="text-center text-white">
                                        <h2 className="font-serif text-2xl font-semibold mb-2">{category.name}</h2>
                                        {category.description && (
                                            <p className="text-sm opacity-90">{category.description}</p>
                                        )}
                                        <div className="mt-4 inline-block bg-white text-black px-6 py-2 rounded-full text-sm font-medium group-hover:bg-opacity-90 transition-colors">
                                            Shop Now
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>

                        {/* Show subcategories if any */}
                        {category.children && category.children.length > 0 && (
                            <div className="mt-4">
                                <h3 className="font-medium mb-2 text-sm text-muted-foreground">Subcategories:</h3>
                                <div className="flex flex-wrap gap-2">
                                    {category.children.map((child) => (
                                        <Link
                                            key={child.id}
                                            href={`/products?category=${child.slug}`}
                                            className="text-xs bg-muted hover:bg-muted/80 px-3 py-1 rounded-full transition-colors"
                                        >
                                            {child.name}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {categories.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-muted-foreground">No categories available at the moment.</p>
                </div>
            )}
        </div>
    )
}