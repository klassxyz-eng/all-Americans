"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ClientOnly } from "@/components/ui/client-only";
import { useDebounce } from "@/lib/hooks/useDebounce";

interface SearchSuggestion {
    id: string;
    name: string;
    slug: string;
    category?: string;
    image?: string;
}

export default function SearchBar() {
    const router = useRouter();
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const debouncedQuery = useDebounce(query, 300);

    // Fetch suggestions when debounced query changes
    useEffect(() => {
        if (debouncedQuery.trim() && debouncedQuery.length >= 2) {
            fetchSuggestions(debouncedQuery);
        } else {
            setSuggestions([]);
            setIsLoading(false);
        }
    }, [debouncedQuery]);

    // Close suggestions when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchSuggestions = async (searchQuery: string) => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}&limit=5`);
            const data = await response.json();
            
            if (data.products) {
                const suggestions: SearchSuggestion[] = data.products.map((product: any) => ({
                    id: product.id,
                    name: product.name,
                    slug: product.slug,
                    category: product.category?.name,
                    image: product.images?.[0]?.imageUrl || product.images?.[0]?.url
                }));
                setSuggestions(suggestions);
                setIsOpen(true);
            }
        } catch (error) {
            console.error("Failed to fetch suggestions:", error);
            setSuggestions([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = (searchQuery?: string) => {
        const finalQuery = searchQuery || query;
        if (finalQuery.trim()) {
            router.push(`/products?q=${encodeURIComponent(finalQuery.trim())}`);
            setIsOpen(false);
            setQuery("");
            inputRef.current?.blur();
        }
    };

    const handleSuggestionClick = (suggestion: SearchSuggestion) => {
        router.push(`/products/${suggestion.slug}`);
        setIsOpen(false);
        setQuery("");
    };

    const clearSearch = () => {
        setQuery("");
        setSuggestions([]);
        setIsOpen(false);
        inputRef.current?.focus();
    };

    return (
        <ClientOnly
            fallback={
                <div className="relative w-full max-w-md">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                            type="text"
                            placeholder="Search products..."
                            className="pl-10 pr-10 h-10"
                            disabled
                        />
                    </div>
                </div>
            }
        >
            <div ref={searchRef} className="relative w-full max-w-md">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                        ref={inputRef}
                        type="text"
                        placeholder="Search products..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                handleSearch();
                            } else if (e.key === "Escape") {
                                setIsOpen(false);
                            }
                        }}
                        onFocus={() => {
                            if (suggestions.length > 0) {
                                setIsOpen(true);
                            }
                        }}
                        className="pl-10 pr-10 h-10"
                    />
                    {query && (
                        <button
                            onClick={clearSearch}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                    {isLoading && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        </div>
                    )}
                </div>

                {/* Search Suggestions */}
                {isOpen && query.trim().length >= 2 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-background border border-border rounded-md shadow-lg z-50 max-h-80 overflow-y-auto">
                        {suggestions.length > 0 ? (
                            <div className="p-2">
                                <div className="text-xs text-muted-foreground mb-2 px-2">
                                    Products
                                </div>
                                {suggestions.map((suggestion) => (
                                    <button
                                        key={suggestion.id}
                                        onClick={() => handleSuggestionClick(suggestion)}
                                        className="w-full flex items-center gap-3 p-2 hover:bg-muted rounded-md text-left"
                                    >
                                        {suggestion.image && (
                                            <img
                                                src={suggestion.image}
                                                alt={suggestion.name}
                                                className="w-8 h-8 object-cover rounded"
                                            />
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium truncate">
                                                {suggestion.name}
                                            </div>
                                            {suggestion.category && (
                                                <div className="text-xs text-muted-foreground">
                                                    in {suggestion.category}
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ) : !isLoading ? (
                            <div className="p-4 text-center text-sm text-muted-foreground">
                                No products found for &ldquo;{query.trim()}&rdquo;
                            </div>
                        ) : null}
                        
                        {query.trim() && (
                            <div className="border-t border-border p-2">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleSearch()}
                                    className="w-full justify-start text-sm"
                                >
                                    <Search className="h-4 w-4 mr-2" />
                                    Search for "{query}"
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </ClientOnly>
    );
}