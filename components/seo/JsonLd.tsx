const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");

export function OrganizationJsonLd() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "ClothingStore",
        name: "All American Boutique",
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        description:
            "Luxury fashion boutique in Sierra Leone. Dresses, jumpsuits, evening wear, and contemporary fashion.",
        address: {
            "@type": "PostalAddress",
            streetAddress: "Goderich & Hill Cot",
            addressLocality: "Freetown",
            addressCountry: "SL",
        },
        telephone: "+232 80 494 633",
        priceRange: "$$",
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    );
}

export function WebsiteJsonLd() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "All American Boutique",
        url: SITE_URL,
        potentialAction: {
            "@type": "SearchAction",
            target: {
                "@type": "EntryPoint",
                urlTemplate: `${SITE_URL}/products?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
        },
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    );
}

interface ProductJsonLdProps {
    name: string;
    description: string;
    image: string;
    url: string;
    price: number;
    currency?: string;
    availability?: "InStock" | "OutOfStock";
    brand?: string;
}

export function ProductJsonLd({
    name,
    description,
    image,
    url,
    price,
    currency = "SLE",
    availability = "InStock",
    brand = "All American Boutique",
}: ProductJsonLdProps) {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Product",
        name,
        description,
        image,
        url,
        brand: {
            "@type": "Brand",
            name: brand,
        },
        offers: {
            "@type": "Offer",
            price: price.toFixed(2),
            priceCurrency: currency,
            availability: `https://schema.org/${availability}`,
            url,
            seller: {
                "@type": "Organization",
                name: "All American Boutique",
            },
        },
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    );
}
