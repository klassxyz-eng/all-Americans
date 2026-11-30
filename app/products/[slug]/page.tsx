import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts, getProducts } from "@/lib/data";
import { ProductDetail } from "@/components/product/ProductDetail";
import { ProductJsonLd } from "@/components/seo/JsonLd";

export const revalidate = 60;
export const dynamicParams = true;

// Pre-render all product pages at build time for better SEO crawling
export async function generateStaticParams() {
    try {
        const products = await getProducts();
        return products.map((product) => ({
            slug: product.slug,
        }));
    } catch (error) {
        console.error("Error generating static params for products:", error);
        return [];
    }
}

export async function generateMetadata({
    params,
}: {
    params: { slug: string };
}): Promise<Metadata> {
    const product = await getProductBySlug(params.slug);

    if (!product) {
        return { title: "Product Not Found" };
    }

    const title = product.name;
    const description =
        product.description?.slice(0, 160) ||
        `Shop ${product.name} at KLASS Boutique. Luxury fashion for the modern woman.`;

    return {
        title,
        description,
        alternates: {
            canonical: `https://www.klassboutique.com/products/${product.slug}`,
        },
        openGraph: {
            title: `${product.name} | KLASS Boutique`,
            description,
            type: "website",
            url: `https://www.klassboutique.com/products/${product.slug}`,
            images: product.images?.[0]
                ? [{ url: product.images[0].imageUrl, alt: product.name }]
                : undefined,
        },
        twitter: {
            card: "summary_large_image",
            title: `${product.name} | KLASS Boutique`,
            description,
            images: product.images?.[0]
                ? [product.images[0].imageUrl]
                : undefined,
        },
    };
}

export default async function ProductDetailPage({
    params,
}: {
    params: { slug: string };
}) {
    const product = await getProductBySlug(params.slug);

    if (!product) {
        notFound();
    }

    const relatedProducts = await getRelatedProducts(product.id, product.categoryId, 4);

    return (
        <>
            <ProductJsonLd
                name={product.name}
                description={product.description?.slice(0, 160) || `Shop ${product.name} at KLASS Boutique.`}
                image={product.images?.[0]?.imageUrl || ""}
                url={`https://www.klassboutique.com/products/${product.slug}`}
                price={product.compareAtPrice || product.basePrice}
                availability={product.status === "active" ? "InStock" : "OutOfStock"}
            />
            <ProductDetail product={product} relatedProducts={relatedProducts} />
        </>
    );
}
