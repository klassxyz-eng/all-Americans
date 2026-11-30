import { createClient, createPublicClient } from './supabase/server'
import type { ProductWithDetails } from './database.types'
import { Product, Category, ProductImage, ProductVariant, HeroBanner, CampaignSection } from './types'

// ==================== PRODUCTS ====================

const defaultImage = "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80"

function mapProduct(p: ProductWithDetails): Product {
    return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        sku: p.sku || '',
        description: p.description || '',
        shortDescription: p.short_description || '',
        basePrice: p.base_price,
        compareAtPrice: p.compare_at_price || undefined,
        categoryId: p.category_id || '',
        category: p.category ? {
            id: p.category.id,
            name: p.category.name,
            slug: p.category.slug,
            description: p.category.description || '',
            imageUrl: p.category.image_url || undefined,
            displayOrder: p.category.display_order || 0,
            isActive: p.category.is_active || false,
        } : undefined,
        brand: p.brand || undefined,
        material: p.material || undefined,
        careInstructions: p.care_instructions || undefined,
        isFeatured: p.is_featured || false,
        isNewArrival: p.is_new_arrival || false,
        isShop: p.is_shop || false,
        status: p.is_active ? 'active' : 'draft', // Mapping boolean to string status
        images: p.images?.map(img => ({
            id: img.id,
            imageUrl: img.url,
            thumbnailUrl: img.url, // Using same URL for thumbnail for now
            displayOrder: img.display_order || 0,
            isFeatured: img.is_primary || false,
            altText: img.alt_text || undefined
        })) || [],
        variants: p.variants?.map(v => ({
            id: v.id,
            productId: v.product_id,
            sku: v.sku || '',
            size: v.size || undefined,
            color: v.color || undefined,
            colorHex: v.color_hex || undefined,
            priceAdjustment: v.price_adjustment || 0,
            stockQuantity: v.stock_quantity || 0,
            isAvailable: (v.stock_quantity || 0) > 0 && (v.is_active || false)
        })) || [],
        createdAt: p.created_at || new Date().toISOString(),
        updatedAt: p.updated_at || new Date().toISOString(),
        averageRating: p.average_rating || 0,
        reviewCount: p.review_count || 0,
    }
}

export async function getProducts(options?: {
    category?: string
    featured?: boolean
    newArrivals?: boolean
    bestSellers?: boolean
    shop?: boolean
    limit?: number
    offset?: number
}): Promise<Product[]> {
    const supabase = createPublicClient()

    let query = supabase
        .from('products')
        .select(`
      *,
      category:categories(*),
      images:product_images(*),
      variants:product_variants(*)
    `)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

    if (options?.category) {
        query = query.eq('categories.slug', options.category)
    }
    if (options?.featured) {
        query = query.eq('is_featured', true)
    }
    if (options?.newArrivals) {
        query = query.eq('is_new_arrival', true)
    }
    if (options?.bestSellers) {
        query = query.eq('is_best_seller', true)
    }
    if (options?.shop) {
        query = query.eq('is_shop', true)
    }
    if (options?.limit) {
        query = query.limit(options.limit)
    }
    if (options?.offset) {
        query = query.range(options.offset, options.offset + (options.limit || 10) - 1)
    }

    const { data, error } = await query

    if (error) {
        console.error('Error fetching products:', error)
        return []
    }

    // Client-side filtering for category if join filtering fails (common issue with Supabase basic joins)
    let filteredData = data as ProductWithDetails[]
    if (options?.category) {
        // Double check if the connected category matches the slug, as inner join filtering syntax can be tricky
        // This is a safeguard. If 'categories.slug' in query handled it, great.
        // Actually, simple .eq('categories.slug', val) implies !inner join in PostgREST usually.
        // But if data returns products with null category (if filtered out), we filter here.
        filteredData = filteredData.filter(p => p.category?.slug === options.category)
    }

    return filteredData.map(mapProduct)
}

export async function getProductsPaginated(options?: {
    query?: string
    category?: string
    featured?: boolean
    newArrivals?: boolean
    bestSellers?: boolean
    shop?: boolean
    limit?: number
    page?: number
}): Promise<{ products: Product[]; total: number }> {
    const supabase = createPublicClient()
    const limit = options?.limit || 12
    const page = options?.page || 1
    const offset = (page - 1) * limit

    let query = supabase
        .from('products')
        .select(`
      *,
      category:categories(*),
      images:product_images(*),
      variants:product_variants(*)
    `)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

    // Build a matching count query
    let countQuery = supabase
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true)

    if (options?.query && options.query.trim()) {
        const cleanQuery = options.query.trim().replace(/[%_,()]/g, ' ').trim()
        const tokens = cleanQuery.split(/\s+/).filter(Boolean)

        if (tokens.length > 0) {
            const orParts = tokens.flatMap((t) => [
                `name.ilike.%${t}%`,
                `short_description.ilike.%${t}%`,
                `description.ilike.%${t}%`,
                `brand.ilike.%${t}%`,
                `material.ilike.%${t}%`,
                `sku.ilike.%${t}%`,
            ])

            // Also include products belonging to matching categories or having matching variant color/size
            const [{ data: catMatches }, { data: varMatches }] = await Promise.all([
                (supabase as any)
                    .from('categories')
                    .select('id')
                    .or(tokens.flatMap((t) => [`name.ilike.%${t}%`, `slug.ilike.%${t}%`]).join(',')),
                (supabase as any)
                    .from('product_variants')
                    .select('product_id')
                    .eq('is_active', true)
                    .or(tokens.flatMap((t) => [`color.ilike.%${t}%`, `size.ilike.%${t}%`]).join(',')),
            ])

            const catIds = (catMatches || []).map((c: any) => c.id)
            const varProductIds = Array.from(new Set((varMatches || []).map((v: any) => v.product_id)))

            if (catIds.length > 0) {
                orParts.push(`category_id.in.(${catIds.join(',')})`)
            }
            if (varProductIds.length > 0) {
                orParts.push(`id.in.(${varProductIds.join(',')})`)
            }

            const orFilter = orParts.join(',')
            query = query.or(orFilter)
            countQuery = countQuery.or(orFilter)
        }
    }

    if (options?.category) {
        // Resolve category + active child categories upfront so PostgREST filters BEFORE pagination
        const { data: catData } = await (supabase as any)
            .from('categories')
            .select('id')
            .eq('slug', options.category)
            .single() as { data: { id: string } | null }

        if (!catData) {
            return { products: [], total: 0 }
        }

        const { data: childCategories } = await (supabase as any)
            .from('categories')
            .select('id')
            .eq('parent_id', catData.id)
            .eq('is_active', true) as { data: { id: string }[] | null }

        const categoryIds = [
            catData.id,
            ...(childCategories?.map((c) => c.id) || []),
        ]

        query = query.in('category_id', categoryIds)
        countQuery = countQuery.in('category_id', categoryIds)
    }
    if (options?.featured) {
        query = query.eq('is_featured', true)
        countQuery = countQuery.eq('is_featured', true)
    }
    if (options?.newArrivals) {
        const { data: newCat } = await (supabase as any)
            .from('categories')
            .select('id')
            .eq('slug', 'newarrivals')
            .maybeSingle() as { data: { id: string } | null }
        if (newCat?.id) {
            query = query.or(`is_new_arrival.eq.true,category_id.eq.${newCat.id}`)
            countQuery = countQuery.or(`is_new_arrival.eq.true,category_id.eq.${newCat.id}`)
        } else {
            query = query.eq('is_new_arrival', true)
            countQuery = countQuery.eq('is_new_arrival', true)
        }
    }
    if (options?.bestSellers) {
        query = query.eq('is_best_seller', true)
        countQuery = countQuery.eq('is_best_seller', true)
    }
    if (options?.shop) {
        const { data: shopCat } = await (supabase as any)
            .from('categories')
            .select('id')
            .eq('slug', 'shop')
            .maybeSingle() as { data: { id: string } | null }
        if (shopCat?.id) {
            query = query.or(`is_shop.eq.true,category_id.eq.${shopCat.id}`)
            countQuery = countQuery.or(`is_shop.eq.true,category_id.eq.${shopCat.id}`)
        } else {
            query = query.eq('is_shop', true)
            countQuery = countQuery.eq('is_shop', true)
        }
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1)

    const [{ data, error }, { count }] = await Promise.all([query, countQuery])

    if (error) {
        console.error('Error fetching paginated products:', error)
        return { products: [], total: 0 }
    }

    const filteredData = (data || []) as ProductWithDetails[]

    return {
        products: filteredData.map(mapProduct),
        total: count || 0,
    }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
    const supabase = createPublicClient()

    const { data, error } = await supabase
        .from('products')
        .select(`
      *,
      category:categories(*),
      images:product_images(*),
      variants:product_variants(*)
    `)
        .eq('slug', slug)
        .eq('is_active', true)
        .single()

    if (error) {
        console.error('Error fetching product:', error)
        return null
    }

    return mapProduct(data as ProductWithDetails)
}

export async function getFeaturedProducts(limit = 8) {
    return getProducts({ featured: true, limit })
}

export async function getNewArrivals(limit = 8) {
    return getProducts({ newArrivals: true, limit })
}

export async function getBestSellers(limit = 8) {
    return getProducts({ bestSellers: true, limit })
}

export async function getShopProducts(limit = 8) {
    return getProducts({ shop: true, limit })
}

export async function getRelatedProducts(productId: string, categoryId: string | null, limit = 4): Promise<Product[]> {
    const supabase = createPublicClient()

    let query = supabase
        .from('products')
        .select(`
      *,
      category:categories(*),
      images:product_images(*),
      variants:product_variants(*)
    `)
        .eq('is_active', true)
        .neq('id', productId)
        .limit(limit)

    if (categoryId) {
        query = query.eq('category_id', categoryId)
    }

    const { data, error } = await query

    if (error) {
        console.error('Error fetching related products:', error)
        return []
    }

    return (data as ProductWithDetails[]).map(mapProduct)
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
    if (ids.length === 0) return []
    const supabase = createPublicClient()

    const { data, error } = await supabase
        .from('products')
        .select(`
      *,
      category:categories(*),
      images:product_images(*),
      variants:product_variants(*)
    `)
        .in('id', ids)
        .eq('is_active', true)

    if (error) {
        console.error('Error fetching products by IDs:', error)
        return []
    }

    return (data as ProductWithDetails[]).map(mapProduct)
}

export async function getRecommendedProducts(limit = 4): Promise<Product[]> {
    // For now, return featured products as recommendations
    // In a real app, this could be personalized or based on viewing history
    return getFeaturedProducts(limit)
}

// ==================== CATEGORIES ====================

function mapCategory(c: any): Category {
    return {
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description || undefined,
        imageUrl: c.image_url || undefined,
        displayOrder: c.display_order || 0,
        isActive: c.is_active || false,
    }
}

export async function getCategories(): Promise<Category[]> {
    const supabase = createPublicClient()

    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })

    if (error) {
        console.error('Error fetching categories:', error)
        return []
    }

    return (data || []).map(mapCategory)
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
    const supabase = createPublicClient()

    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .single()

    if (error) {
        console.error('Error fetching category:', error)
        return null
    }

    return mapCategory(data)
}

// ==================== WISHLIST ====================

export async function getWishlist(userId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('wishlist')
        .select(`
      *,
      product:products(
        *,
        category:categories(*),
        images:product_images(*),
        variants:product_variants(*)
      )
    `)
        .eq('user_id', userId)

    if (error) {
        console.error('Error fetching wishlist:', error)
        return []
    }

    return data
}

export async function addToWishlist(userId: string, productId: string) {
    const supabase = await createClient()

    const { error } = await (supabase as any)
        .from('wishlist')
        .insert({ user_id: userId, product_id: productId })

    if (error) {
        console.error('Error adding to wishlist:', error)
        return false
    }

    return true
}

export async function removeFromWishlist(userId: string, productId: string) {
    const supabase = await createClient()

    const { error } = await (supabase as any)
        .from('wishlist')
        .delete()
        .eq('user_id', userId)
        .eq('product_id', productId)

    if (error) {
        console.error('Error removing from wishlist:', error)
        return false
    }

    return true
}

// ==================== ORDERS ====================

export async function getUserOrders(userId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('orders')
        .select(`
      *,
      items:order_items(*)
    `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching orders:', error)
        return []
    }

    return data
}

export async function getOrderByNumber(orderNumber: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('orders')
        .select(`
      *,
      items:order_items(*)
    `)
        .eq('order_number', orderNumber)
        .single()

    if (error) {
        console.error('Error fetching order:', error)
        return null
    }

    return data
}

// ==================== USER PROFILE ====================

export async function getUserProfile(userId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single()

    if (error) {
        console.error('Error fetching user profile:', error)
        return null
    }

    return data
}

export async function updateUserProfile(userId: string, updates: {
    first_name?: string
    last_name?: string
    phone?: string
    date_of_birth?: string
}) {
    const supabase = await createClient()

    const { error } = await (supabase as any)
        .from('user_profiles')
        .update(updates)
        .eq('id', userId)

    if (error) {
        console.error('Error updating user profile:', error)
        return false
    }

    return true
}

// ==================== ADDRESSES ====================

export async function getUserAddresses(userId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching addresses:', error)
        return []
    }

    return data
}

// ==================== HERO BANNERS ====================

function mapHeroBanner(b: any): HeroBanner {
    return {
        id: b.id,
        title: b.title,
        subtitle: b.subtitle,
        description: b.description || undefined,
        imageUrl: b.image_url,
        videoUrl: b.video_url || undefined,
        mediaType: b.media_type || undefined,
        ctaText: b.cta_text,
        ctaLink: b.cta_link,
        displayOrder: b.display_order || 0,
        isActive: b.is_active || false,
        createdAt: b.created_at,
        updatedAt: b.updated_at
    }
}

export async function getHeroBanners(): Promise<HeroBanner[]> {
    const supabase = createPublicClient()

    const { data, error } = await supabase
        .from('hero_banners')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })

    if (error) {
        console.error('Error fetching hero banners:', error)
        return []
    }

    return (data || []).map(mapHeroBanner)
}

// ==================== CAMPAIGN SECTIONS ====================

function mapCampaignSection(row: any): CampaignSection {
    return {
        id: row.id,
        positionKey: row.position_key,
        title: row.title,
        subtitle: row.subtitle,
        description: row.description || undefined,
        mediaUrl: row.media_url || undefined,
        mediaType: row.media_type || undefined,
        ctaText: row.cta_text || undefined,
        ctaLink: row.cta_link || undefined,
        imagePosition: row.image_position || undefined,
        theme: row.theme || undefined,
        displayOrder: row.display_order || 0,
        isActive: row.is_active || false,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    }
}

export async function getCampaignSections(): Promise<CampaignSection[]> {
    const supabase = createPublicClient()

    const { data, error } = await supabase
        .from('campaign_sections')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })

    if (error) {
        console.error('Error fetching campaign sections:', error)
        return []
    }

    return (data || []).map(mapCampaignSection)
}