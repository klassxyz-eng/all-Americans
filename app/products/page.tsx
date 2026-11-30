import type { Metadata } from "next";
import { getProductsPaginated, getCategories } from "@/lib/data";
import { ProductListing } from "@/components/product/ProductListing";

export const metadata: Metadata = {
    title: "Shop All Products",
    description:
        "Browse our complete collection of luxury fashion at All American Boutique. Dresses, jumpsuits, evening wear, wedding dresses, tops, bottoms, and accessories.",
    alternates: {
        canonical: "https://allamericanboutique.com/products",
    },
    openGraph: {
        title: "Shop All Products | All American Boutique",
        description:
            "Browse our complete collection of luxury fashion. Dresses, jumpsuits, evening wear, and more.",
        url: "https://allamericanboutique.com/products",
    },
};

interface ProductsPageProps {
    searchParams: { category?: string; filter?: string; q?: string };
}

const filterLabels: Record<string, { title: string; subtitle: string }> = {
    featured: { title: "Featured", subtitle: "Editor's Picks — our hand-selected favorites" },
    new: { title: "New Arrivals", subtitle: "Just landed — the latest additions to our collection" },
    bestsellers: { title: "Best Sellers", subtitle: "Customer favorites — the pieces everyone loves" },
    shop: { title: "Shop", subtitle: "Curated selection for the modern woman" },
};

// Category slugs that map to boolean flags instead of category_id filtering
const SPECIAL_CATEGORY_SLUGS: Record<string, string> = {
    shop: "shop",
    newarrivals: "new",
    // Add more here if needed, e.g. sale: "sale"
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
    const categorySlug = searchParams.category || null;
    const explicitFilter = searchParams.filter || null;
    const searchQuery = searchParams.q?.trim() || null;

    // If the category slug maps to a boolean flag, use that instead
    const mappedFilter = categorySlug ? SPECIAL_CATEGORY_SLUGS[categorySlug] : null;
    const filter = explicitFilter || mappedFilter || null;

    // Build getProducts options
    const isSpecialCategory = categorySlug ? !!SPECIAL_CATEGORY_SLUGS[categorySlug] : false;
    const { products, total: totalCount } = await getProductsPaginated({
        query: searchQuery || undefined,
        category: (!isSpecialCategory && categorySlug) ? categorySlug : undefined,
        featured: filter === "featured" ? true : undefined,
        newArrivals: filter === "new" ? true : undefined,
        bestSellers: filter === "bestsellers" ? true : undefined,
        shop: filter === "shop" ? true : undefined,
        page: 1,
        limit: 12,
    });
    const categories = await getCategories();

    // Find the selected category if provided (only for real categories)
    const selectedCategory = (categorySlug && !isSpecialCategory)
        ? categories.find(cat => cat.slug === categorySlug)
        : null;

    const filterInfo = filter ? filterLabels[filter] : null;
    const pageTitle = selectedCategory
        ? selectedCategory.name
        : filterInfo
        ? filterInfo.title
        : "All Products";
    const pageSubtitle = selectedCategory
        ? `Discover our ${selectedCategory.name.toLowerCase()} collection`
        : filterInfo
        ? filterInfo.subtitle
        : "Discover our complete collection of luxury fashion pieces";

    return (
        <div className="min-h-screen">
            <div className="container mx-auto px-4 py-8 lg:py-12">
                <ProductListing 
                    initialProducts={products} 
                    categories={categories}
                    initialCategorySlug={isSpecialCategory ? undefined : (searchParams.category || undefined)}
                    initialFilter={filter}
                    initialTotalCount={totalCount}
                />
            </div>
        </div>
    );
}
