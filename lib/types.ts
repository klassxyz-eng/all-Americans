export interface Product {
    id: string;
    name: string;
    slug: string;
    sku: string;
    description: string;
    shortDescription?: string;
    basePrice: number;
    compareAtPrice?: number;
    categoryId: string;
    category?: Category;
    brand?: string;
    material?: string;
    careInstructions?: string;
    isFeatured: boolean;
    isNewArrival: boolean;
    isShop: boolean;
    status: "active" | "draft" | "archived";
    images: ProductImage[];
    variants: ProductVariant[];
    createdAt: string;
    updatedAt: string;
    averageRating?: number;
    reviewCount?: number;
}

export interface ProductImage {
    id: string;
    imageUrl: string;
    thumbnailUrl: string;
    displayOrder: number;
    isFeatured: boolean;
    altText?: string;
}

export interface ProductVariant {
    id: string;
    productId: string;
    sku: string;
    size?: string;
    color?: string;
    colorHex?: string;
    priceAdjustment: number;
    stockQuantity: number;
    isAvailable: boolean;
}

export interface Category {
    id: string;
    name: string;
    slug: string;
    description?: string;
    imageUrl?: string;
    displayOrder: number;
    isActive: boolean;
}

export interface CartItem {
    id: string;
    productId: string;
    variantId: string;
    quantity: number;
    product: Product;
    variant: ProductVariant;
}

export interface WishlistItem {
    id: string;
    productId: string;
    product: Product;
}

export interface HeroBanner {
    id: string;
    title: string;
    subtitle: string;
    description?: string;
    imageUrl: string;
    videoUrl?: string;
    mediaType?: "image" | "video";
    ctaText: string;
    ctaLink: string;
    displayOrder: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CampaignSection {
    id: string;
    positionKey: string;
    title: string;
    subtitle: string;
    description?: string;
    mediaUrl?: string;
    mediaType?: "image" | "video";
    ctaText?: string;
    ctaLink?: string;
    imagePosition?: "left" | "right";
    theme?: "light" | "dark";
    displayOrder: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface AboutImage {
    id: string;
    positionKey: string;
    imageUrl: string;
    altText?: string;
    sourceType: "url" | "upload";
    storagePath?: string;
    createdAt: string;
    updatedAt: string;
}

// Position keys and their descriptions for the About page
export const ABOUT_IMAGE_POSITIONS = {
    hero_pill_1: { label: "Hero Pill 1", description: "Editorial detail (first pill image)" },
    hero_pill_2: { label: "Hero Pill 2", description: "Luxury layering (second pill image)" },
    hero_pill_3: { label: "Hero Pill 3", description: "Statement accessory (third pill image)" },
    card_street_style: { label: "Card Image", description: "Street style card image" },
    circle_portrait: { label: "Circle Portrait", description: "Editorial portrait (left circle)" },
    circle_statement: { label: "Circle Statement", description: "Statement styling (right circle)" },
    circle_centerpiece: { label: "Circle Centerpiece", description: "Centerpiece look (center circle)" },
    small_circle_global: { label: "Small Circle", description: "Global fashion (small circle)" },
    banner_modern: { label: "Banner", description: "Modern tailoring (wide banner)" },
    signature_look: { label: "Signature Look", description: "Signature look (large circle)" },
    evening_statement: { label: "Evening Statement", description: "Evening statement (rounded rect)" },
    texture_focus: { label: "Texture Focus", description: "Texture focus (rounded rect)" },
} as const;

export const CAMPAIGN_SECTION_POSITIONS = {
    "spring-collection": {
        label: "Spring Collection",
        description: "Something About Her section",
    },
    "red-label": {
        label: "Red Label",
        description: "Premium Collection section",
    },
    "apres-all-night": {
        label: "Après All Night",
        description: "Evening Collection section",
    },
} as const;