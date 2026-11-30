import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { Product as AppProduct } from '@/lib/types'

function mapProduct(p: any): AppProduct {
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
        category: p.category
            ? {
                  id: p.category.id,
                  name: p.category.name,
                  slug: p.category.slug,
                  description: p.category.description || '',
                  imageUrl: p.category.image_url || undefined,
                  displayOrder: p.category.display_order || 0,
                  isActive: p.category.is_active || false,
              }
            : undefined,
        brand: p.brand || undefined,
        material: p.material || undefined,
        careInstructions: p.care_instructions || undefined,
        isFeatured: p.is_featured || false,
        isNewArrival: p.is_new_arrival || false,
        isShop: p.is_shop || false,
        status: p.is_active ? 'active' : 'draft',
        images:
            p.images?.map((img: any) => ({
                id: img.id,
                imageUrl: img.url,
                thumbnailUrl: img.url,
                displayOrder: img.display_order || 0,
                isFeatured: img.is_primary || false,
                altText: img.alt_text || undefined,
            })) || [],
        variants:
            p.variants?.map((v: any) => ({
                id: v.id,
                productId: v.product_id,
                sku: v.sku || '',
                size: v.size || undefined,
                color: v.color || undefined,
                colorHex: v.color_hex || undefined,
                priceAdjustment: v.price_adjustment || 0,
                stockQuantity: v.stock_quantity || 0,
                isAvailable: (v.stock_quantity || 0) > 0 && (v.is_active || false),
            })) || [],
        createdAt: p.created_at || new Date().toISOString(),
        updatedAt: p.updated_at || new Date().toISOString(),
        averageRating: p.average_rating || 0,
        reviewCount: p.review_count || 0,
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const query = searchParams.get('q')
        const rawCategory = searchParams.get('category')?.trim() || null

        const sortBy = searchParams.get('sort') || 'relevance'
        const rawFilter = searchParams.get('filter') || null
        const minPrice = searchParams.get('minPrice')
        const maxPrice = searchParams.get('maxPrice')
        const minRating = searchParams.get('minRating')
        const sizesParam = searchParams.get('sizes')
        const colorsParam = searchParams.get('colors')
        const selectedSizes = sizesParam
            ? sizesParam.split(',').map((s) => s.trim()).filter(Boolean)
            : []
        const selectedColors = colorsParam
            ? colorsParam.split(',').map((c) => c.trim()).filter(Boolean)
            : []
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '12')
        const offset = (page - 1) * limit

        // Category slugs that map to boolean flags instead of category_id filtering
        const SPECIAL_CATEGORY_SLUGS: Record<string, string> = {
            shop: 'shop',
            newarrivals: 'new',
        }

        // If category is a special slug, convert it to a filter flag
        const mappedFilter = rawCategory ? SPECIAL_CATEGORY_SLUGS[rawCategory] : null
        const filter = rawFilter || mappedFilter || null
        const isSpecialCategory = rawCategory ? !!SPECIAL_CATEGORY_SLUGS[rawCategory] : false
        const category = (rawCategory && !isSpecialCategory) ? rawCategory : null

        const supabase = await createClient()

        // Build the base query
        let dbQuery = supabase
            .from('products')
            .select(`
                *,
                category:categories(*),
                images:product_images(*),
                variants:product_variants(*)
            `)
            .eq('is_active', true)

        // Apply collection filter (featured, new arrivals, best sellers, shop)
        // For "new" and "shop", match BOTH the boolean flag AND products assigned via the category dropdown
        let specialCollectionOr: string | null = null
        if (filter === 'featured') {
            dbQuery = dbQuery.eq('is_featured', true)
        } else if (filter === 'new') {
            const { data: newCat } = await (supabase as any)
                .from('categories')
                .select('id')
                .eq('slug', 'newarrivals')
                .maybeSingle()
            if (newCat?.id) {
                specialCollectionOr = `is_new_arrival.eq.true,category_id.eq.${newCat.id}`
                dbQuery = dbQuery.or(specialCollectionOr)
            } else {
                dbQuery = dbQuery.eq('is_new_arrival', true)
            }
        } else if (filter === 'bestsellers') {
            dbQuery = dbQuery.eq('is_best_seller', true)
        } else if (filter === 'shop') {
            const { data: shopCat } = await (supabase as any)
                .from('categories')
                .select('id')
                .eq('slug', 'shop')
                .maybeSingle()
            if (shopCat?.id) {
                specialCollectionOr = `is_shop.eq.true,category_id.eq.${shopCat.id}`
                dbQuery = dbQuery.or(specialCollectionOr)
            } else {
                dbQuery = dbQuery.eq('is_shop', true)
            }
        }

        // Build clean single-line search filter (matches product fields, category name/slug, and variant color/size)
        let searchOrFilter: string | null = null
        const normalizedQuery = query?.trim().replace(/[%_,()]/g, ' ').trim() || ''
        const searchTokens = normalizedQuery.split(/\s+/).filter(Boolean)

        if (searchTokens.length > 0) {
            const orParts = searchTokens.flatMap((t) => [
                `name.ilike.%${t}%`,
                `short_description.ilike.%${t}%`,
                `description.ilike.%${t}%`,
                `brand.ilike.%${t}%`,
                `material.ilike.%${t}%`,
                `sku.ilike.%${t}%`,
            ])

            const [{ data: catMatches }, { data: varMatches }] = await Promise.all([
                (supabase as any)
                    .from('categories')
                    .select('id')
                    .or(searchTokens.flatMap((t) => [`name.ilike.%${t}%`, `slug.ilike.%${t}%`]).join(',')),
                (supabase as any)
                    .from('product_variants')
                    .select('product_id')
                    .eq('is_active', true)
                    .or(searchTokens.flatMap((t) => [`color.ilike.%${t}%`, `size.ilike.%${t}%`]).join(',')),
            ])

            const matchedCatIds = (catMatches || []).map((c: any) => c.id)
            const matchedVarProdIds = Array.from(new Set((varMatches || []).map((v: any) => v.product_id)))

            if (matchedCatIds.length > 0) {
                orParts.push(`category_id.in.(${matchedCatIds.join(',')})`)
            }
            if (matchedVarProdIds.length > 0) {
                orParts.push(`id.in.(${matchedVarProdIds.join(',')})`)
            }

            searchOrFilter = orParts.join(',')
            dbQuery = dbQuery.or(searchOrFilter)
        }

        // Resolve category IDs once (including active child categories)
        let resolvedCategoryIds: string[] | null = null
        if (category) {
            const { data: categoryCandidates, error: categoryError } = await (supabase as any)
                .from('categories')
                .select('id, slug, name')
                .or(`slug.ilike.%${category}%,name.ilike.%${category}%`)
                .limit(10) as { data: { id: string; slug: string; name: string }[] | null; error: any }

            if (categoryError || !categoryCandidates?.length) {
                return NextResponse.json({
                    products: [],
                    pagination: { page, limit, total: 0, totalPages: 0 },
                    filters: { query, category, sortBy, minPrice, maxPrice, minRating },
                })
            }

            const normalizedCategory = category.toLowerCase()
            const categoryRow =
                categoryCandidates.find(
                    (candidate) => candidate.slug.toLowerCase() === normalizedCategory
                ) ||
                categoryCandidates.find(
                    (candidate) => candidate.name.toLowerCase() === normalizedCategory
                ) ||
                categoryCandidates[0]

            const { data: childCategories } = await (supabase as any)
                .from('categories')
                .select('id')
                .eq('parent_id', categoryRow.id)
                .eq('is_active', true)

            resolvedCategoryIds = [
                categoryRow.id,
                ...(childCategories?.map((child: { id: string }) => child.id) || []),
            ]

            dbQuery = dbQuery.in('category_id', resolvedCategoryIds)
        }

        // Resolve matching product IDs for case-insensitive size/color variant filters BEFORE pagination
        let variantFilteredProductIds: string[] | null = null
        if (selectedSizes.length > 0 || selectedColors.length > 0) {
            let variantQuery = (supabase as any)
                .from('product_variants')
                .select('product_id, size, color')
                .eq('is_active', true)

            if (selectedSizes.length > 0) {
                const sizeOr = selectedSizes
                    .map((s) => `size.ilike.${s.replace(/,/g, '')}`)
                    .join(',')
                variantQuery = variantQuery.or(sizeOr)
            }

            const { data: matchedVariants, error: variantErr } = await variantQuery
            if (variantErr) {
                console.error('Variant filter error:', variantErr)
                return NextResponse.json({ error: 'Search failed' }, { status: 500 })
            }

            const normalizedColors = selectedColors.map((c) => c.toLowerCase())
            const matchingRows = (matchedVariants || []).filter((v: any) => {
                if (normalizedColors.length === 0) return true
                const vColor = String(v.color || '').toLowerCase()
                return normalizedColors.some((c) => vColor === c || vColor.includes(c))
            })

            variantFilteredProductIds = Array.from(
                new Set(matchingRows.map((v: any) => String(v.product_id)))
            )

            if (variantFilteredProductIds.length === 0) {
                return NextResponse.json({
                    products: [],
                    pagination: { page, limit, total: 0, totalPages: 0 },
                    filters: { query, category, sortBy, minPrice, maxPrice, minRating },
                })
            }

            dbQuery = dbQuery.in('id', variantFilteredProductIds)
        }

        // Apply price filters
        if (minPrice) {
            dbQuery = dbQuery.gte('base_price', parseFloat(minPrice))
        }
        if (maxPrice) {
            dbQuery = dbQuery.lte('base_price', parseFloat(maxPrice))
        }

        // Apply rating filter
        if (minRating) {
            dbQuery = dbQuery.gte('average_rating', parseFloat(minRating))
        }

        // Apply sorting
        switch (sortBy) {
            case 'price_asc':
                dbQuery = dbQuery.order('base_price', { ascending: true })
                break
            case 'price_desc':
                dbQuery = dbQuery.order('base_price', { ascending: false })
                break
            case 'rating':
                dbQuery = dbQuery.order('average_rating', { ascending: false })
                break
            case 'newest':
                dbQuery = dbQuery.order('created_at', { ascending: false })
                break
            case 'popular':
                dbQuery = dbQuery.order('view_count', { ascending: false })
                break
            default: // relevance
                if (query && query.trim()) {
                    // For text search, order by relevance (this is simplified)
                    dbQuery = dbQuery.order('is_featured', { ascending: false })
                        .order('average_rating', { ascending: false })
                } else {
                    dbQuery = dbQuery.order('created_at', { ascending: false })
                }
        }

        // Apply pagination
        dbQuery = dbQuery.range(offset, offset + limit - 1)

        const { data: products, error } = await dbQuery

        if (error) {
            console.error('Search error:', error)
            return NextResponse.json({ error: 'Search failed' }, { status: 500 })
        }

        // Get total count for pagination
        let countQuery = supabase
            .from('products')
            .select('id', { count: 'exact', head: true })
            .eq('is_active', true)

        // Apply the same collection filters to the count query
        if (specialCollectionOr) {
            countQuery = countQuery.or(specialCollectionOr)
        } else if (filter === 'featured') {
            countQuery = countQuery.eq('is_featured', true)
        } else if (filter === 'new') {
            countQuery = countQuery.eq('is_new_arrival', true)
        } else if (filter === 'bestsellers') {
            countQuery = countQuery.eq('is_best_seller', true)
        } else if (filter === 'shop') {
            countQuery = countQuery.eq('is_shop', true)
        }

        if (searchOrFilter) {
            countQuery = countQuery.or(searchOrFilter)
        }

        if (resolvedCategoryIds) {
            countQuery = countQuery.in('category_id', resolvedCategoryIds)
        }

        if (variantFilteredProductIds) {
            countQuery = countQuery.in('id', variantFilteredProductIds)
        }

        if (minPrice) {
            countQuery = countQuery.gte('base_price', parseFloat(minPrice))
        }
        if (maxPrice) {
            countQuery = countQuery.lte('base_price', parseFloat(maxPrice))
        }
        if (minRating) {
            countQuery = countQuery.gte('average_rating', parseFloat(minRating))
        }

        const { count } = await countQuery

        // Save search history if user is logged in and query exists
        if (query && query.trim()) {
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (user) {
                    await (supabase as any)
                        .from('search_history')
                        .insert({
                            user_id: user.id,
                            search_query: query.trim(),
                            results_count: count || 0
                        })
                }
            } catch (error) {
                // Don't fail the search if history saving fails
                console.error('Failed to save search history:', error)
            }
        }

        let mappedProducts = (products || []).map(mapProduct)

        // When sorting by relevance with a search query, prioritize exact & title matches first
        if (sortBy === 'relevance' && searchTokens.length > 0) {
            const lowerQuery = normalizedQuery.toLowerCase()
            const lowerTokens = searchTokens.map((t) => t.toLowerCase())

            const scoreProduct = (p: AppProduct): number => {
                const name = p.name.toLowerCase()
                const catName = (p.category?.name || '').toLowerCase()
                const desc = `${p.shortDescription} ${p.description}`.toLowerCase()
                let score = 0
                if (name === lowerQuery) score += 100
                if (name.includes(lowerQuery)) score += 50
                for (const t of lowerTokens) {
                    if (name.includes(t)) score += 20
                    if (catName.includes(t)) score += 10
                    if (p.variants.some((v) => (v.color || '').toLowerCase().includes(t))) score += 8
                    if (desc.includes(t)) score += 3
                }
                return score
            }

            mappedProducts = mappedProducts.sort((a, b) => scoreProduct(b) - scoreProduct(a))
        }

        return NextResponse.json({
            products: mappedProducts,
            pagination: {
                page,
                limit,
                total: count || 0,
                totalPages: Math.ceil((count || 0) / limit)
            },
            filters: {
                query,
                category,
                sortBy,
                minPrice,
                maxPrice,
                minRating
            }
        })

    } catch (error) {
        console.error('Search API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}