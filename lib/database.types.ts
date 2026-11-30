export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type Database = {
    public: {
        Tables: {
            about_images: {
                Row: {
                    id: string
                    position_key: string
                    image_url: string
                    alt_text: string | null
                    source_type: string
                    storage_path: string | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    id?: string
                    position_key: string
                    image_url: string
                    alt_text?: string | null
                    source_type?: string
                    storage_path?: string | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    id?: string
                    position_key?: string
                    image_url?: string
                    alt_text?: string | null
                    source_type?: string
                    storage_path?: string | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Relationships: []
            }
            addresses: {
                Row: {
                    address_line_1: string
                    address_line_2: string | null
                    city: string
                    company: string | null
                    country: string
                    created_at: string | null
                    first_name: string
                    id: string
                    is_default_billing: boolean | null
                    is_default_shipping: boolean | null
                    label: string | null
                    last_name: string
                    phone: string | null
                    postal_code: string
                    state: string | null
                    updated_at: string | null
                    user_id: string
                }
                Insert: {
                    address_line_1: string
                    address_line_2?: string | null
                    city: string
                    company?: string | null
                    country?: string
                    created_at?: string | null
                    first_name: string
                    id?: string
                    is_default_billing?: boolean | null
                    is_default_shipping?: boolean | null
                    label?: string | null
                    last_name: string
                    phone?: string | null
                    postal_code: string
                    state?: string | null
                    updated_at?: string | null
                    user_id: string
                }
                Update: {
                    address_line_1?: string
                    address_line_2?: string | null
                    city?: string
                    company?: string | null
                    country?: string
                    created_at?: string | null
                    first_name?: string
                    id?: string
                    is_default_billing?: boolean | null
                    is_default_shipping?: boolean | null
                    label?: string | null
                    last_name?: string
                    phone?: string | null
                    postal_code?: string
                    state?: string | null
                    updated_at?: string | null
                    user_id?: string
                }
                Relationships: []
            }
            cart_items: {
                Row: {
                    created_at: string | null
                    id: string
                    product_id: string
                    quantity: number
                    session_id: string | null
                    updated_at: string | null
                    user_id: string | null
                    variant_id: string | null
                }
                Insert: {
                    created_at?: string | null
                    id?: string
                    product_id: string
                    quantity?: number
                    session_id?: string | null
                    updated_at?: string | null
                    user_id?: string | null
                    variant_id?: string | null
                }
                Update: {
                    created_at?: string | null
                    id?: string
                    product_id?: string
                    quantity?: number
                    session_id?: string | null
                    updated_at?: string | null
                    user_id?: string | null
                    variant_id?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "cart_items_product_id_fkey"
                        columns: ["product_id"]
                        isOneToOne: false
                        referencedRelation: "products"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "cart_items_variant_id_fkey"
                        columns: ["variant_id"]
                        isOneToOne: false
                        referencedRelation: "product_variants"
                        referencedColumns: ["id"]
                    }
                ]
            }
            categories: {
                Row: {
                    created_at: string | null
                    description: string | null
                    display_order: number | null
                    id: string
                    image_url: string | null
                    is_active: boolean | null
                    name: string
                    parent_id: string | null
                    slug: string
                    updated_at: string | null
                }
                Insert: {
                    created_at?: string | null
                    description?: string | null
                    display_order?: number | null
                    id?: string
                    image_url?: string | null
                    is_active?: boolean | null
                    name: string
                    parent_id?: string | null
                    slug: string
                    updated_at?: string | null
                }
                Update: {
                    created_at?: string | null
                    description?: string | null
                    display_order?: number | null
                    id?: string
                    image_url?: string | null
                    is_active?: boolean | null
                    name?: string
                    parent_id?: string | null
                    slug?: string
                    updated_at?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "categories_parent_id_fkey"
                        columns: ["parent_id"]
                        isOneToOne: false
                        referencedRelation: "categories"
                        referencedColumns: ["id"]
                    }
                ]
            }
            hero_banners: {
                Row: {
                    id: string
                    title: string
                    subtitle: string
                    description: string | null
                    image_url: string | null
                    video_url: string | null
                    media_type: string | null
                    cta_text: string
                    cta_link: string
                    display_order: number | null
                    is_active: boolean | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    id?: string
                    title: string
                    subtitle: string
                    description?: string | null
                    image_url?: string | null
                    video_url?: string | null
                    media_type?: string | null
                    cta_text: string
                    cta_link: string
                    display_order?: number | null
                    is_active?: boolean | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    id?: string
                    title?: string
                    subtitle?: string
                    description?: string | null
                    image_url?: string | null
                    video_url?: string | null
                    media_type?: string | null
                    cta_text?: string
                    cta_link?: string
                    display_order?: number | null
                    is_active?: boolean | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Relationships: []
            }
            newsletter_subscribers: {
                Row: {
                    id: string
                    email: string
                    subscribed_at: string | null
                    is_active: boolean | null
                }
                Insert: {
                    id?: string
                    email: string
                    subscribed_at?: string | null
                    is_active?: boolean | null
                }
                Update: {
                    id?: string
                    email?: string
                    subscribed_at?: string | null
                    is_active?: boolean | null
                }
                Relationships: []
            }
            campaign_sections: {
                Row: {
                    id: string
                    position_key: string
                    title: string
                    subtitle: string
                    description: string | null
                    media_url: string | null
                    media_type: string | null
                    cta_text: string | null
                    cta_link: string | null
                    image_position: string | null
                    theme: string | null
                    display_order: number | null
                    is_active: boolean | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    id?: string
                    position_key: string
                    title: string
                    subtitle: string
                    description?: string | null
                    media_url?: string | null
                    media_type?: string | null
                    cta_text?: string | null
                    cta_link?: string | null
                    image_position?: string | null
                    theme?: string | null
                    display_order?: number | null
                    is_active?: boolean | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    id?: string
                    position_key?: string
                    title?: string
                    subtitle?: string
                    description?: string | null
                    media_url?: string | null
                    media_type?: string | null
                    cta_text?: string | null
                    cta_link?: string | null
                    image_position?: string | null
                    theme?: string | null
                    display_order?: number | null
                    is_active?: boolean | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Relationships: []
            }
            order_items: {
                Row: {
                    color: string | null
                    created_at: string | null
                    id: string
                    order_id: string
                    product_id: string | null
                    product_image: string | null
                    product_name: string
                    quantity: number
                    size: string | null
                    total_price: number
                    unit_price: number
                    variant_id: string | null
                }
                Insert: {
                    color?: string | null
                    created_at?: string | null
                    id?: string
                    order_id: string
                    product_id?: string | null
                    product_image?: string | null
                    product_name: string
                    quantity: number
                    size?: string | null
                    total_price: number
                    unit_price: number
                    variant_id?: string | null
                }
                Update: {
                    color?: string | null
                    created_at?: string | null
                    id?: string
                    order_id?: string
                    product_id?: string | null
                    product_image?: string | null
                    product_name?: string
                    quantity?: number
                    size?: string | null
                    total_price?: number
                    unit_price?: number
                    variant_id?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "order_items_order_id_fkey"
                        columns: ["order_id"]
                        isOneToOne: false
                        referencedRelation: "orders"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "order_items_product_id_fkey"
                        columns: ["product_id"]
                        isOneToOne: false
                        referencedRelation: "products"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "order_items_variant_id_fkey"
                        columns: ["variant_id"]
                        isOneToOne: false
                        referencedRelation: "product_variants"
                        referencedColumns: ["id"]
                    }
                ]
            }
            orders: {
                Row: {
                    billing_address: Json
                    created_at: string | null
                    currency: string | null
                    delivered_at: string | null
                    discount_amount: number | null
                    email: string
                    id: string
                    notes: string | null
                    order_number: string
                    payment_intent_id: string | null
                    payment_method: string | null
                    shipped_at: string | null
                    shipping_address: Json
                    shipping_cost: number | null
                    shipping_method: string | null
                    status: string | null
                    subtotal: number
                    tax_amount: number | null
                    total: number
                    updated_at: string | null
                    user_id: string | null
                }
                Insert: {
                    billing_address: Json
                    created_at?: string | null
                    currency?: string | null
                    delivered_at?: string | null
                    discount_amount?: number | null
                    email: string
                    id?: string
                    notes?: string | null
                    order_number: string
                    payment_intent_id?: string | null
                    payment_method?: string | null
                    shipped_at?: string | null
                    shipping_address: Json
                    shipping_cost?: number | null
                    shipping_method?: string | null
                    status?: string | null
                    subtotal: number
                    tax_amount?: number | null
                    total: number
                    updated_at?: string | null
                    user_id?: string | null
                }
                Update: {
                    billing_address?: Json
                    created_at?: string | null
                    currency?: string | null
                    delivered_at?: string | null
                    discount_amount?: number | null
                    email?: string
                    id?: string
                    notes?: string | null
                    order_number?: string
                    payment_intent_id?: string | null
                    payment_method?: string | null
                    shipped_at?: string | null
                    shipping_address?: Json
                    shipping_cost?: number | null
                    shipping_method?: string | null
                    status?: string | null
                    subtotal?: number
                    tax_amount?: number | null
                    total?: number
                    updated_at?: string | null
                    user_id?: string | null
                }
                Relationships: []
            }
            product_images: {
                Row: {
                    alt_text: string | null
                    created_at: string | null
                    display_order: number | null
                    id: string
                    is_primary: boolean | null
                    product_id: string
                    url: string
                }
                Insert: {
                    alt_text?: string | null
                    created_at?: string | null
                    display_order?: number | null
                    id?: string
                    is_primary?: boolean | null
                    product_id: string
                    url: string
                }
                Update: {
                    alt_text?: string | null
                    created_at?: string | null
                    display_order?: number | null
                    id?: string
                    is_primary?: boolean | null
                    product_id?: string
                    url?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "product_images_product_id_fkey"
                        columns: ["product_id"]
                        isOneToOne: false
                        referencedRelation: "products"
                        referencedColumns: ["id"]
                    }
                ]
            }
            product_variants: {
                Row: {
                    color: string | null
                    color_hex: string | null
                    created_at: string | null
                    id: string
                    is_active: boolean | null
                    low_stock_threshold: number | null
                    price_adjustment: number | null
                    product_id: string
                    size: string | null
                    sku: string | null
                    stock_quantity: number | null
                    updated_at: string | null
                }
                Insert: {
                    color?: string | null
                    color_hex?: string | null
                    created_at?: string | null
                    id?: string
                    is_active?: boolean | null
                    low_stock_threshold?: number | null
                    price_adjustment?: number | null
                    product_id: string
                    size?: string | null
                    sku?: string | null
                    stock_quantity?: number | null
                    updated_at?: string | null
                }
                Update: {
                    color?: string | null
                    color_hex?: string | null
                    created_at?: string | null
                    id?: string
                    is_active?: boolean | null
                    low_stock_threshold?: number | null
                    price_adjustment?: number | null
                    product_id?: string
                    size?: string | null
                    sku?: string | null
                    stock_quantity?: number | null
                    updated_at?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "product_variants_product_id_fkey"
                        columns: ["product_id"]
                        isOneToOne: false
                        referencedRelation: "products"
                        referencedColumns: ["id"]
                    }
                ]
            }
            products: {
                Row: {
                    base_price: number
                    brand: string | null
                    care_instructions: string | null
                    category_id: string | null
                    compare_at_price: number | null
                    created_at: string | null
                    description: string | null
                    id: string
                    is_active: boolean | null
                    is_best_seller: boolean | null
                    is_featured: boolean | null
                    is_new_arrival: boolean | null
                    is_shop: boolean | null
                    material: string | null
                    meta_description: string | null
                    meta_title: string | null
                    name: string
                    short_description: string | null
                    sku: string | null
                    slug: string
                    updated_at: string | null
                    search_vector: string | null
                    view_count: number | null
                    review_count: number | null
                    average_rating: number | null
                }
                Insert: {
                    base_price: number
                    brand?: string | null
                    care_instructions?: string | null
                    category_id?: string | null
                    compare_at_price?: number | null
                    created_at?: string | null
                    description?: string | null
                    id?: string
                    is_active?: boolean | null
                    is_best_seller?: boolean | null
                    is_featured?: boolean | null
                    is_new_arrival?: boolean | null
                    is_shop?: boolean | null
                    material?: string | null
                    meta_description?: string | null
                    meta_title?: string | null
                    name: string
                    short_description?: string | null
                    sku?: string | null
                    slug: string
                    updated_at?: string | null
                    search_vector?: string | null
                    view_count?: number | null
                    review_count?: number | null
                    average_rating?: number | null
                }
                Update: {
                    base_price?: number
                    brand?: string | null
                    care_instructions?: string | null
                    category_id?: string | null
                    compare_at_price?: number | null
                    created_at?: string | null
                    description?: string | null
                    id?: string
                    is_active?: boolean | null
                    is_best_seller?: boolean | null
                    is_featured?: boolean | null
                    is_new_arrival?: boolean | null
                    is_shop?: boolean | null
                    material?: string | null
                    meta_description?: string | null
                    meta_title?: string | null
                    name?: string
                    short_description?: string | null
                    sku?: string | null
                    slug?: string
                    updated_at?: string | null
                    search_vector?: string | null
                    view_count?: number | null
                    review_count?: number | null
                    average_rating?: number | null
                }
                Relationships: [
                    {
                        foreignKeyName: "products_category_id_fkey"
                        columns: ["category_id"]
                        isOneToOne: false
                        referencedRelation: "categories"
                        referencedColumns: ["id"]
                    }
                ]
            }
            user_profiles: {
                Row: {
                    avatar_url: string | null
                    created_at: string | null
                    date_of_birth: string | null
                    email: string | null
                    first_name: string | null
                    id: string
                    last_name: string | null
                    phone: string | null
                    preferences: Json | null
                    role: string
                    updated_at: string | null
                    email_verified: boolean | null
                    last_login: string | null
                    login_count: number | null
                    is_active: boolean | null
                }
                Insert: {
                    avatar_url?: string | null
                    created_at?: string | null
                    date_of_birth?: string | null
                    email?: string | null
                    first_name?: string | null
                    id: string
                    last_name?: string | null
                    phone?: string | null
                    preferences?: Json | null
                    role?: string
                    updated_at?: string | null
                    email_verified?: boolean | null
                    last_login?: string | null
                    login_count?: number | null
                    is_active?: boolean | null
                }
                Update: {
                    avatar_url?: string | null
                    created_at?: string | null
                    date_of_birth?: string | null
                    email?: string | null
                    first_name?: string | null
                    id?: string
                    last_name?: string | null
                    phone?: string | null
                    preferences?: Json | null
                    role?: string
                    updated_at?: string | null
                    email_verified?: boolean | null
                    last_login?: string | null
                    login_count?: number | null
                    is_active?: boolean | null
                }
                Relationships: []
            }
            product_reviews: {
                Row: {
                    id: string
                    product_id: string
                    user_id: string | null
                    rating: number
                    title: string | null
                    comment: string | null
                    is_verified_purchase: boolean | null
                    is_approved: boolean | null
                    helpful_count: number | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    id?: string
                    product_id: string
                    user_id?: string | null
                    rating: number
                    title?: string | null
                    comment?: string | null
                    is_verified_purchase?: boolean | null
                    is_approved?: boolean | null
                    helpful_count?: number | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    id?: string
                    product_id?: string
                    user_id?: string | null
                    rating?: number
                    title?: string | null
                    comment?: string | null
                    is_verified_purchase?: boolean | null
                    is_approved?: boolean | null
                    helpful_count?: number | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "product_reviews_product_id_fkey"
                        columns: ["product_id"]
                        isOneToOne: false
                        referencedRelation: "products"
                        referencedColumns: ["id"]
                    }
                ]
            }
            review_helpfulness: {
                Row: {
                    id: string
                    review_id: string
                    user_id: string
                    is_helpful: boolean
                    created_at: string | null
                }
                Insert: {
                    id?: string
                    review_id: string
                    user_id: string
                    is_helpful: boolean
                    created_at?: string | null
                }
                Update: {
                    id?: string
                    review_id?: string
                    user_id?: string
                    is_helpful?: boolean
                    created_at?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "review_helpfulness_review_id_fkey"
                        columns: ["review_id"]
                        isOneToOne: false
                        referencedRelation: "product_reviews"
                        referencedColumns: ["id"]
                    }
                ]
            }
            search_history: {
                Row: {
                    id: string
                    user_id: string | null
                    search_query: string
                    results_count: number | null
                    created_at: string | null
                }
                Insert: {
                    id?: string
                    user_id?: string | null
                    search_query: string
                    results_count?: number | null
                    created_at?: string | null
                }
                Update: {
                    id?: string
                    user_id?: string | null
                    search_query?: string
                    results_count?: number | null
                    created_at?: string | null
                }
                Relationships: []
            }
            wishlist: {
                Row: {
                    created_at: string | null
                    id: string
                    product_id: string
                    user_id: string
                }
                Insert: {
                    created_at?: string | null
                    id?: string
                    product_id: string
                    user_id: string
                }
                Update: {
                    created_at?: string | null
                    id?: string
                    product_id?: string
                    user_id?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "wishlist_product_id_fkey"
                        columns: ["product_id"]
                        isOneToOne: false
                        referencedRelation: "products"
                        referencedColumns: ["id"]
                    }
                ]
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            generate_order_number: {
                Args: Record<PropertyKey, never>
                Returns: string
            }
        }
        Enums: {
            [_ in never]: never
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}

// Helper types for easier access
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Convenience types
export type Product = Tables<'products'>
export type ProductVariant = Tables<'product_variants'>
export type ProductImage = Tables<'product_images'>
export type Category = Tables<'categories'>
export type HeroBanner = Tables<'hero_banners'>
export type Order = Tables<'orders'>
export type OrderItem = Tables<'order_items'>
export type Address = Tables<'addresses'>
export type UserProfile = Tables<'user_profiles'>
export type WishlistItem = Tables<'wishlist'>
export type CartItem = Tables<'cart_items'>
export type ProductReview = Tables<'product_reviews'>
export type ReviewHelpfulness = Tables<'review_helpfulness'>
export type SearchHistory = Tables<'search_history'>
export type AboutImageRow = Tables<'about_images'>

// Product with relations
export type ProductWithDetails = Product & {
    category: Category | null
    images: ProductImage[]
    variants: ProductVariant[]
}
