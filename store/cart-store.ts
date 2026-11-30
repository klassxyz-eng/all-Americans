import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Product, ProductVariant } from "@/lib/types";

export interface CartItem {
    id: string;
    productId: string;
    variantId?: string;
    name: string;
    slug: string;
    price: number;
    quantity: number;
    image: string;
    size?: string;
    color?: string;
    colorHex?: string;
    maxQuantity: number;
}

interface CartStore {
    items: CartItem[];
    isOpen: boolean;

    // Actions
    addItem: (product: Product, variant?: ProductVariant, quantity?: number) => void;
    removeItem: (itemId: string) => void;
    updateQuantity: (itemId: string, quantity: number) => void;
    clearCart: () => void;
    openCart: () => void;
    closeCart: () => void;
    toggleCart: () => void;

    // Computed
    getItemCount: () => number;
    getSubtotal: () => number;
}

const generateItemId = (productId: string, variantId?: string): string => {
    return variantId ? `${productId}-${variantId}` : productId;
};

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],
            isOpen: false,

            addItem: (product, variant, quantity = 1) => {
                const itemId = generateItemId(product.id, variant?.id);
                const items = get().items;
                const existingItem = items.find((item) => item.id === itemId);

                const price = product.basePrice + (variant?.priceAdjustment || 0);
                const maxQuantity = variant?.stockQuantity || 99;

                if (existingItem) {
                    const newQuantity = Math.min(
                        existingItem.quantity + quantity,
                        maxQuantity
                    );
                    set({
                        items: items.map((item) =>
                            item.id === itemId ? { ...item, quantity: newQuantity } : item
                        ),
                        isOpen: true,
                    });
                } else {
                    const newItem: CartItem = {
                        id: itemId,
                        productId: product.id,
                        variantId: variant?.id,
                        name: product.name,
                        slug: product.slug,
                        price,
                        quantity,
                        image: product.images[0]?.imageUrl || "",
                        size: variant?.size,
                        color: variant?.color,
                        colorHex: variant?.colorHex,
                        maxQuantity,
                    };
                    set({ items: [...items, newItem], isOpen: true });
                }
            },

            removeItem: (itemId) => {
                set({ items: get().items.filter((item) => item.id !== itemId) });
            },

            updateQuantity: (itemId, quantity) => {
                if (quantity < 1) {
                    get().removeItem(itemId);
                    return;
                }

                set({
                    items: get().items.map((item) =>
                        item.id === itemId
                            ? { ...item, quantity: Math.min(quantity, item.maxQuantity) }
                            : item
                    ),
                });
            },

            clearCart: () => {
                set({ items: [] });
            },

            openCart: () => set({ isOpen: true }),
            closeCart: () => set({ isOpen: false }),
            toggleCart: () => set({ isOpen: !get().isOpen }),

            getItemCount: () => {
                return get().items.reduce((total, item) => total + item.quantity, 0);
            },

            getSubtotal: () => {
                return get().items.reduce(
                    (total, item) => total + item.price * item.quantity,
                    0
                );
            },
        }),
        {
            name: "aab-cart",
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({ items: state.items }),
        }
    )
);
