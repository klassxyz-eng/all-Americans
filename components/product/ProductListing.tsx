"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { ProductGrid } from "@/components/product/ProductGrid";
import { cn } from "@/lib/utils";
import { Product, Category } from "@/lib/types";

const PRODUCTS_PER_PAGE = 12;

interface ProductListingProps {
    initialProducts: Product[];
    categories: Category[];
    initialCategorySlug?: string;
    initialFilter?: string | null;
    initialTotalCount?: number;
}

const sortOptions = [
    { value: "relevance", label: "Relevance" },
    { value: "newest", label: "Newest" },
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
    { value: "rating", label: "Highest Rated" },
    { value: "popular", label: "Most Popular" },
];

const sizes = ["XS", "S", "M", "L", "XL"];

const colors = [
    { name: "Black", hex: "#1A1A1A" },
    { name: "White", hex: "#FFFFFF" },
    { name: "Navy", hex: "#000080" },
    { name: "Wine", hex: "#722F37" },
    { name: "Blush", hex: "#FFB6C1" },
    { name: "Ivory", hex: "#FFFFF0" },
    { name: "Sage", hex: "#9DC183" },
];

const priceRanges = [
    { value: "0-500", label: "Under NLe 500" },
    { value: "500-1000", label: "NLe 500 - NLe 1,000" },
    { value: "1000-2500", label: "NLe 1,000 - NLe 2,500" },
    { value: "2500-5000", label: "NLe 2,500 - NLe 5,000" },
    { value: "5000-50000", label: "NLe 5,000+" },
];

// Category slugs that map to boolean flags instead of category_id filtering
const SPECIAL_CATEGORY_SLUGS: Record<string, string> = {
    shop: "shop",
    newarrivals: "new",
};

export function ProductListing({ initialProducts, categories, initialCategorySlug, initialFilter, initialTotalCount }: ProductListingProps) {
    const searchParams = useSearchParams();
    const searchQuery = searchParams.get('q');
    const categoryParam = searchParams.get('category');
    
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [isLoading, setIsLoading] = useState(false);
    const [sortBy, setSortBy] = useState("relevance");
    const isInitialMount = useRef(true);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(initialTotalCount || initialProducts.length);
    const totalPages = Math.ceil(totalCount / PRODUCTS_PER_PAGE);
    
    // Initialize filters from URL params
    const initialCategorySlugValue = initialCategorySlug || categoryParam || null;
    const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | null>(
        initialCategorySlugValue
    );
    const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
    const [selectedColors, setSelectedColors] = useState<string[]>([]);
    const [selectedPriceRange, setSelectedPriceRange] = useState<string | null>(null);
    const [minRating, setMinRating] = useState<number | null>(null);
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

    // Sync category state when navigating via URL (e.g. searching from a category page clears categoryParam)
    useEffect(() => {
        setSelectedCategorySlug(initialCategorySlug || categoryParam || null);
    }, [initialCategorySlug, categoryParam]);

    // Track a "filter fingerprint" to detect filter changes vs page-only changes
    const filterFingerprint = useMemo(() =>
        JSON.stringify({
            searchQuery, categoryParam, selectedCategorySlug, sortBy,
            selectedSizes, selectedColors, selectedPriceRange, minRating,
        }),
        [searchQuery, categoryParam, selectedCategorySlug, sortBy,
         selectedSizes, selectedColors, selectedPriceRange, minRating]
    );
    const prevFilterFingerprint = useRef(filterFingerprint);

    // Single effect: fetches whenever filters or page changes
    useEffect(() => {
        // Skip initial mount — server already provided correct data
        if (isInitialMount.current) {
            isInitialMount.current = false;
            prevFilterFingerprint.current = filterFingerprint;
            return;
        }

        const filtersChanged = filterFingerprint !== prevFilterFingerprint.current;
        prevFilterFingerprint.current = filterFingerprint;

        if (filtersChanged) {
            // Filters changed: reset to page 1 and fetch
            setCurrentPage(1);
            fetchProducts(1);
        } else {
            // Only page changed (user clicked Next/Previous)
            fetchProducts(currentPage);
        }
    }, [filterFingerprint, currentPage]);

    const fetchProducts = async (page: number) => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            
            if (searchQuery) params.set('q', searchQuery);
            const effectiveCategory = selectedCategorySlug || categoryParam;
            if (effectiveCategory) params.set('category', effectiveCategory);
            if (initialFilter) params.set('filter', initialFilter);
            if (sortBy !== 'relevance') params.set('sort', sortBy);
            if (selectedPriceRange) {
                const [min, max] = selectedPriceRange.split('-');
                params.set('minPrice', min);
                if (max !== '1000') params.set('maxPrice', max);
            }
            if (minRating) params.set('minRating', minRating.toString());
            if (selectedSizes.length > 0) params.set('sizes', selectedSizes.join(','));
            if (selectedColors.length > 0) params.set('colors', selectedColors.join(','));
            params.set('page', page.toString());
            params.set('limit', PRODUCTS_PER_PAGE.toString());
            
            const response = await fetch(`/api/search?${params.toString()}`);
            const data = await response.json();
            
            if (data.products) {
                setProducts(data.products);
            }

            // Update pagination from API response
            if (data.pagination) {
                setTotalCount(data.pagination.total);
            }
        } catch (error) {
            console.error('Failed to fetch products:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleSize = (size: string) => {
        setSelectedSizes((prev) => (prev[0] === size ? [] : [size]));
    };

    const toggleColor = (color: string) => {
        setSelectedColors((prev) => (prev[0] === color ? [] : [color]));
    };

    const clearFilters = () => {
        setSelectedCategorySlug(null);
        setSelectedSizes([]);
        setSelectedColors([]);
        setSelectedPriceRange(null);
        setMinRating(null);
        setSortBy("relevance");
    };

    const handlePageChange = (page: number) => {
        if (page < 1 || page > totalPages || page === currentPage) return;
        setCurrentPage(page);
        // Scroll to top of the product listing
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Generate page numbers with ellipsis for large page counts
    const getPageNumbers = (): (number | "...")[] => {
        if (totalPages <= 7) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        const pages: (number | "...")[] = [];

        // Always show first page
        pages.push(1);

        if (currentPage > 3) {
            pages.push("...");
        }

        // Show pages around current page
        const start = Math.max(2, currentPage - 1);
        const end = Math.min(totalPages - 1, currentPage + 1);
        for (let i = start; i <= end; i++) {
            pages.push(i);
        }

        if (currentPage < totalPages - 2) {
            pages.push("...");
        }

        // Always show last page
        pages.push(totalPages);

        return pages;
    };

    const activeFiltersCount =
        (selectedCategorySlug ? 1 : 0) +
        selectedSizes.length +
        selectedColors.length +
        (selectedPriceRange ? 1 : 0) +
        (minRating ? 1 : 0);

    // Compute the dynamic page title based on current filter/category state
    const FILTER_LABELS: Record<string, { title: string; subtitle: string }> = {
        featured: { title: "Featured", subtitle: "Editor's Picks — our hand-selected favorites" },
        new: { title: "New Arrivals", subtitle: "Just landed — the latest additions to our collection" },
        bestsellers: { title: "Best Sellers", subtitle: "Customer favorites — the pieces everyone loves" },
        shop: { title: "Shop", subtitle: "Curated selection for the modern woman" },
    };

    const currentPageInfo = useMemo(() => {
        // Check if a special category is selected via sidebar
        if (selectedCategorySlug) {
            const specialFilter = SPECIAL_CATEGORY_SLUGS[selectedCategorySlug];
            if (specialFilter && FILTER_LABELS[specialFilter]) {
                return FILTER_LABELS[specialFilter];
            }
            // Regular category
            const cat = categories.find((c) => c.slug === selectedCategorySlug);
            if (cat) {
                return { title: cat.name, subtitle: `Discover our ${cat.name.toLowerCase()} collection` };
            }
        }
        // Check if initialFilter is set (from URL ?filter=...)
        if (initialFilter && FILTER_LABELS[initialFilter]) {
            return FILTER_LABELS[initialFilter];
        }
        return { title: "All Products", subtitle: "Discover our complete collection of luxury fashion pieces" };
    }, [selectedCategorySlug, initialFilter, categories]);

    // For non-search pages, use client-side filtering
    const filteredProducts = useMemo(() => {
        if (searchQuery || categoryParam || selectedCategorySlug) {
            return products; // Already filtered by API
        }

        let result = [...initialProducts];

        // Filter by category (handle special categories via boolean flags)
        if (selectedCategorySlug) {
            const specialFilter = SPECIAL_CATEGORY_SLUGS[selectedCategorySlug];
            if (specialFilter === "shop") {
                result = result.filter((p) => p.isShop);
            } else if (specialFilter === "new") {
                result = result.filter((p) => p.isNewArrival);
            } else if (specialFilter === "featured") {
                result = result.filter((p) => p.isFeatured);
            } else {
                const selectedCategoryId =
                    categories.find((cat) => cat.slug === selectedCategorySlug)?.id || null;
                if (selectedCategoryId) {
                    result = result.filter((p) => p.categoryId === selectedCategoryId);
                }
            }
        }

        // Filter by size
        if (selectedSizes.length > 0) {
            result = result.filter((p) =>
                p.variants.some((v) => v.size && selectedSizes.includes(v.size))
            );
        }

        // Filter by color
        if (selectedColors.length > 0) {
            result = result.filter((p) =>
                p.variants.some((v) => v.color && selectedColors.includes(v.color))
            );
        }

        // Filter by price range
        if (selectedPriceRange) {
            const [min, max] = selectedPriceRange.split("-").map((v) =>
                v === "1000" ? Infinity : parseInt(v)
            );
            result = result.filter((p) => {
                if (max === Infinity) return p.basePrice >= min;
                return p.basePrice >= min && p.basePrice <= max;
            });
        }

        // Filter by rating
        if (minRating) {
            result = result.filter((p) => (p.averageRating || 0) >= minRating);
        }

        // Sort
        switch (sortBy) {
            case "newest":
                result.sort(
                    (a, b) =>
                        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
                break;
            case "price_asc":
                result.sort((a, b) => a.basePrice - b.basePrice);
                break;
            case "price_desc":
                result.sort((a, b) => b.basePrice - a.basePrice);
                break;
            case "rating":
                result.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
                break;
            case "popular":
                result.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
                break;
        }

        return result;
    }, [
        sortBy,
        selectedCategorySlug,
        selectedSizes,
        selectedColors,
        selectedPriceRange,
        minRating,
        initialProducts,
        products,
        searchQuery,
        categoryParam,
        categories,
    ]);

    const FilterSidebar = () => (
        <div className="space-y-8">
            {/* Categories */}
            <div>
                <h3 className="font-semibold mb-4 uppercase text-sm tracking-wider">
                    Category
                </h3>
                <div className="space-y-2">
                    {categories.map((category) => (
                        <button
                            key={category.id}
                            onClick={() =>
                                setSelectedCategorySlug(
                                    selectedCategorySlug === category.slug
                                        ? null
                                        : category.slug
                                )
                            }
                            className={cn(
                                "block w-full text-left py-1.5 text-sm transition-colors",
                                selectedCategorySlug === category.slug
                                    ? "font-semibold text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {category.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Rating */}
            <div>
                <h3 className="font-semibold mb-4 uppercase text-sm tracking-wider">
                    Rating
                </h3>
                <div className="space-y-2">
                    {[4, 3, 2, 1].map((rating) => (
                        <button
                            key={rating}
                            onClick={() => setMinRating(minRating === rating ? null : rating)}
                            className={cn(
                                "flex items-center gap-2 w-full text-left py-1.5 text-sm transition-colors",
                                minRating === rating
                                    ? "font-semibold text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <svg
                                        key={star}
                                        className={`w-4 h-4 ${
                                            star <= rating ? "text-yellow-400 fill-current" : "text-gray-300"
                                        }`}
                                        viewBox="0 0 20 20"
                                    >
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                ))}
                            </div>
                            & Up
                        </button>
                    ))}
                </div>
            </div>

            {/* Size */}
            <div>
                <h3 className="font-semibold mb-4 uppercase text-sm tracking-wider">
                    Size
                </h3>
                <div className="flex flex-wrap gap-2">
                    {sizes.map((size) => (
                        <button
                            key={size}
                            onClick={() => toggleSize(size)}
                            className={cn(
                                "px-4 py-2 text-sm border transition-colors",
                                selectedSizes.includes(size)
                                    ? "border-luxury-charcoal bg-luxury-charcoal text-white"
                                    : "border-border hover:border-ring"
                            )}
                        >
                            {size}
                        </button>
                    ))}
                </div>
            </div>

            {/* Color */}
            <div>
                <h3 className="font-semibold mb-4 uppercase text-sm tracking-wider">
                    Color
                </h3>
                <div className="flex flex-wrap gap-3">
                    {colors.map((color) => (
                        <button
                            key={color.name}
                            onClick={() => toggleColor(color.name)}
                            className={cn(
                                "w-8 h-8 rounded-full border-2 transition-all",
                                selectedColors.includes(color.name)
                                    ? "ring-2 ring-offset-2 ring-luxury-charcoal"
                                    : "border-border"
                            )}
                            style={{ backgroundColor: color.hex }}
                            title={color.name}
                        />
                    ))}
                </div>
            </div>

            {/* Price */}
            <div>
                <h3 className="font-semibold mb-4 uppercase text-sm tracking-wider">
                    Price
                </h3>
                <div className="space-y-2">
                    {priceRanges.map((range) => (
                        <button
                            key={range.value}
                            onClick={() =>
                                setSelectedPriceRange(
                                    selectedPriceRange === range.value ? null : range.value
                                )
                            }
                            className={cn(
                                "block w-full text-left py-1.5 text-sm transition-colors",
                                selectedPriceRange === range.value
                                    ? "font-semibold text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {range.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Clear filters */}
            {activeFiltersCount > 0 && (
                <Button
                    variant="outline"
                    className="w-full"
                    onClick={clearFilters}
                >
                    Clear All Filters ({activeFiltersCount})
                </Button>
            )}
        </div>
    );

    return (
        <>
            {/* Dynamic page header */}
            {!searchQuery && (
                <div className="bg-luxury-cream py-12 lg:py-16 -mx-4 px-4 mb-8 lg:mb-12 text-center">
                    <h1 className="font-serif text-4xl lg:text-5xl font-semibold mb-4">
                        {currentPageInfo.title}
                    </h1>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        {currentPageInfo.subtitle}
                    </p>
                </div>
            )}

            <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-12">
            {/* Desktop sidebar */}
            <aside className="hidden lg:block">
                <div className="sticky top-28">
                    <FilterSidebar />
                </div>
            </aside>

            {/* Main content */}
            <main>
                {/* Search results header */}
                {searchQuery && (
                    <div className="mb-6">
                        <h1 className="text-2xl font-semibold mb-2">
                            Search Results for "{searchQuery}"
                        </h1>
                        <p className="text-muted-foreground">
                            {isLoading ? "Searching..." : `${filteredProducts.length} products found`}
                        </p>
                    </div>
                )}

                {/* Toolbar */}
                <div className="flex items-center justify-between mb-8 pb-4 border-b">
                    <div className="flex items-center gap-4">
                        {/* Mobile filter button */}
                        <Sheet
                            open={isMobileFiltersOpen}
                            onOpenChange={setIsMobileFiltersOpen}
                        >
                            <SheetTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="lg:hidden gap-2"
                                >
                                    <SlidersHorizontal className="h-4 w-4" />
                                    Filters
                                    {activeFiltersCount > 0 && (
                                        <span className="bg-luxury-charcoal text-white text-xs px-1.5 py-0.5 rounded-full">
                                            {activeFiltersCount}
                                        </span>
                                    )}
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left">
                                <SheetHeader>
                                    <SheetTitle>Filters</SheetTitle>
                                </SheetHeader>
                                <div className="mt-8">
                                    <FilterSidebar />
                                </div>
                            </SheetContent>
                        </Sheet>

                        <p className="text-sm text-muted-foreground">
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Loading...
                                </span>
                            ) : totalPages > 1 ? (
                                `Showing ${(currentPage - 1) * PRODUCTS_PER_PAGE + 1}–${Math.min(currentPage * PRODUCTS_PER_PAGE, totalCount)} of ${totalCount} products`
                            ) : (
                                `${totalCount} products`
                            )}
                        </p>
                    </div>

                    {/* Sort dropdown */}
                    <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                            {sortOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Active filters */}
                {activeFiltersCount > 0 && (
                    <div className="flex flex-wrap items-center gap-2 mb-6">
                        {selectedCategorySlug && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-muted text-sm rounded-full">
                                {categories.find((c) => c.slug === selectedCategorySlug)?.name}
                                <button
                                    onClick={() => setSelectedCategorySlug(null)}
                                    className="hover:text-red-500"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {minRating && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-muted text-sm rounded-full">
                                {minRating}+ Stars
                                <button
                                    onClick={() => setMinRating(null)}
                                    className="hover:text-red-500"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        {selectedSizes.map((size) => (
                            <span
                                key={size}
                                className="inline-flex items-center gap-1 px-3 py-1 bg-muted text-sm rounded-full"
                            >
                                Size: {size}
                                <button
                                    onClick={() => toggleSize(size)}
                                    className="hover:text-red-500"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        ))}
                        {selectedColors.map((color) => (
                            <span
                                key={color}
                                className="inline-flex items-center gap-1 px-3 py-1 bg-muted text-sm rounded-full"
                            >
                                {color}
                                <button
                                    onClick={() => toggleColor(color)}
                                    className="hover:text-red-500"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        ))}
                        {selectedPriceRange && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-muted text-sm rounded-full">
                                {priceRanges.find((r) => r.value === selectedPriceRange)?.label}
                                <button
                                    onClick={() => setSelectedPriceRange(null)}
                                    className="hover:text-red-500"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        )}
                        <button
                            onClick={clearFilters}
                            className="text-sm text-muted-foreground hover:text-foreground underline"
                        >
                            Clear all
                        </button>
                    </div>
                )}

                {/* Product grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="animate-pulse">
                                <div className="aspect-[3/4] bg-gray-200 rounded-lg mb-4"></div>
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <ProductGrid products={filteredProducts} />
                )}

                {/* Pagination */}
                {totalPages > 1 && !isLoading && (
                    <nav aria-label="Product pagination" className="mt-12 flex items-center justify-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="gap-1"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                        </Button>

                        <div className="flex items-center gap-1">
                            {getPageNumbers().map((pageNum, idx) =>
                                pageNum === "..." ? (
                                    <span key={`ellipsis-${idx}`} className="px-2 text-muted-foreground">
                                        …
                                    </span>
                                ) : (
                                    <Button
                                        key={pageNum}
                                        variant={currentPage === pageNum ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => handlePageChange(pageNum as number)}
                                        className={cn(
                                            "min-w-[36px]",
                                            currentPage === pageNum && "pointer-events-none"
                                        )}
                                    >
                                        {pageNum}
                                    </Button>
                                )
                            )}
                        </div>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="gap-1"
                        >
                            Next
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </nav>
                )}
            </main>
        </div>
        </>
    );
}
