import type { Metadata } from "next";
import { getRecommendedProducts } from "@/lib/data";
import { CartContent } from "@/components/cart/CartContent";

export const metadata: Metadata = {
    title: "Shopping Cart",
    robots: { index: false, follow: true },
};

export default async function CartPage() {
    // Fetch recommended products on server
    const recommendedProducts = await getRecommendedProducts(4);

    return <CartContent recommendedProducts={recommendedProducts} />;
}
