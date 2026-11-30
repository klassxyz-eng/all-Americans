import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Product } from "@/lib/types";

interface WishlistItem {
    productId: string;
    addedAt: string;
}

interface WishlistStore {
    items: WishlistItem[];

    // Actions
    addItem: (productId: string) => void;
    removeItem: (productId: string) => void;
    toggleItem: (productId: string) => void;
    clearWishlist: () => void;
    syncWithServer: () => Promise<void>;

    // Queries
    isInWishlist: (productId: string) => boolean;
    getItemCount: () => number;
}

export const useWishlistStore = create<WishlistStore>()(
    persist(
        (set, get) => ({
            items: [],

            addItem: (productId) => {
                const items = get().items;
                if (!items.find((item) => item.productId === productId)) {
                    set({
                        items: [
                            ...items,
                            { productId, addedAt: new Date().toISOString() },
                        ],
                    });
                    if (typeof window !== "undefined") {
                        fetch("/api/wishlist", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ productId }),
                        }).catch(() => {});
                    }
                }
            },

            removeItem: (productId) => {
                set({
                    items: get().items.filter((item) => item.productId !== productId),
                });
                if (typeof window !== "undefined") {
                    fetch(`/api/wishlist?productId=${encodeURIComponent(productId)}`, {
                        method: "DELETE",
                    }).catch(() => {});
                }
            },

            toggleItem: (productId) => {
                const isInWishlist = get().isInWishlist(productId);
                if (isInWishlist) {
                    get().removeItem(productId);
                } else {
                    get().addItem(productId);
                }
            },

            clearWishlist: () => {
                set({ items: [] });
                if (typeof window !== "undefined") {
                    fetch("/api/wishlist", { method: "DELETE" }).catch(() => {});
                }
            },

            syncWithServer: async () => {
                if (typeof window === "undefined") return;
                try {
                    const localItems = get().items;
                    if (localItems.length > 0) {
                        await fetch("/api/wishlist", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                productIds: localItems.map((i) => i.productId),
                            }),
                        });
                    }

                    const res = await fetch("/api/wishlist");
                    if (!res.ok) return;
                    const data = await res.json();
                    if (data.authenticated && Array.isArray(data.items)) {
                        const mergedMap = new Map<string, WishlistItem>();
                        for (const item of data.items as WishlistItem[]) {
                            mergedMap.set(item.productId, item);
                        }
                        for (const item of localItems) {
                            if (!mergedMap.has(item.productId)) {
                                mergedMap.set(item.productId, item);
                            }
                        }
                        set({ items: Array.from(mergedMap.values()) });
                    }
                } catch {
                    // Fail silently — localStorage remains authoritative fallback
                }
            },

            isInWishlist: (productId) => {
                return get().items.some((item) => item.productId === productId);
            },

            getItemCount: () => {
                return get().items.length;
            },
        }),
        {
            name: "aab-wishlist",
            storage: createJSONStorage(() => localStorage),
        }
    )
);
