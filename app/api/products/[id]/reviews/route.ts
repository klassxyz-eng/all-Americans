import { NextRequest, NextResponse } from 'next/server'

import { createClient } from '@/lib/supabase/server'

import { z } from 'zod'

import type { InsertTables } from '@/lib/database.types'



const createReviewSchema = z.object({

    rating: z.number().min(1).max(5),

    title: z.string().min(1).max(200).optional(),

    comment: z.string().max(2000).optional(),

})



export async function GET(

    request: NextRequest,

    { params }: { params: { id: string } }

) {

    try {

        const { searchParams } = new URL(request.url)

        const page = parseInt(searchParams.get('page') || '1')

        const limit = parseInt(searchParams.get('limit') || '10')

        const sortBy = searchParams.get('sort') || 'newest'

        const offset = (page - 1) * limit



        const supabase = await createClient()



        // Build query

        let query = supabase

            .from('product_reviews')

            .select(`

                *,

                user:user_profiles(first_name, last_name)

            `)

            .eq('product_id', params.id)

            .eq('is_approved', true)



        // Apply sorting

        switch (sortBy) {

            case 'oldest':

                query = query.order('created_at', { ascending: true })

                break

            case 'rating_high':

                query = query.order('rating', { ascending: false })

                break

            case 'rating_low':

                query = query.order('rating', { ascending: true })

                break

            case 'helpful':

                query = query.order('helpful_count', { ascending: false })

                break

            default: // newest

                query = query.order('created_at', { ascending: false })

        }



        // Apply pagination

        query = query.range(offset, offset + limit - 1)



        const { data: reviews, error } = await query



        if (error) {

            console.error('Error fetching reviews:', error)

            return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 })

        }



        // Get total count

        const { count } = await supabase

            .from('product_reviews')

            .select('id', { count: 'exact', head: true })

            .eq('product_id', params.id)

            .eq('is_approved', true)



        // Get rating distribution

        const { data: ratingStats } = await supabase

            .from('product_reviews')

            .select('rating')

            .eq('product_id', params.id)

            .eq('is_approved', true)



        const totalReviews = count || 0

        const averageRating = totalReviews

            ? (ratingStats || []).reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / totalReviews

            : 0



        const ratingDistribution = [1, 2, 3, 4, 5].map(rating => ({

            rating,

            count: ratingStats?.filter((r: any) => r.rating === rating).length || 0

        }))



        return NextResponse.json({

            reviews: reviews || [],

            pagination: {

                page,

                limit,

                total: count || 0,

                totalPages: Math.ceil((count || 0) / limit)

            },

            totalReviews,

            averageRating,

            ratingDistribution,

            sortBy

        })



    } catch (error) {

        console.error('Reviews API error:', error)

        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

    }

}



export async function POST(

    request: NextRequest,

    { params }: { params: { id: string } }

) {

    try {

        const supabase = await createClient()



        // Check authentication

        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {

            return NextResponse.json({ error: 'Authentication required' }, { status: 401 })

        }



        // Parse request body

        const body = await request.json()

        const validatedData = createReviewSchema.parse(body)



        // Check if user already reviewed this product

        const { data: existingReview } = await supabase

            .from('product_reviews')

            .select('id')

            .eq('product_id', params.id)

            .eq('user_id', user.id)

            .maybeSingle()



        if (existingReview) {

            return NextResponse.json({ error: 'You have already reviewed this product' }, { status: 400 })

        }



        // Check if user purchased this product (optional verification)

        let isVerifiedPurchase = false

        try {

            const { data: userOrders } = await supabase

                .from('orders')

                .select('id')

                .eq('user_id', user.id)



            if (userOrders && userOrders.length > 0) {

                const orderIds = userOrders.map((o: any) => o.id)

                const { data: matchingItems } = await supabase

                    .from('order_items')

                    .select('id')

                    .eq('product_id', params.id)

                    .in('order_id', orderIds)

                    .limit(1)



                isVerifiedPurchase = !!(matchingItems && matchingItems.length > 0)

            }

        } catch {

            // Non-critical — just means we can't verify purchase

        }



        // Create review

        const reviewData = {

            product_id: params.id,

            user_id: user.id,

            rating: validatedData.rating,

            title: validatedData.title || null,

            comment: validatedData.comment || null,

            is_verified_purchase: isVerifiedPurchase,

            is_approved: true

        }



        const { data: review, error } = await supabase

            .from('product_reviews')

            .insert(reviewData as any)

            .select(`

                *,

                user:user_profiles(first_name, last_name)

            `)

            .single()



        if (error) {

            console.error('Error creating review:', error)

            return NextResponse.json({ error: 'Failed to create review' }, { status: 500 })

        }



        return NextResponse.json({ review }, { status: 201 })



    } catch (error) {

        if (error instanceof z.ZodError) {

            return NextResponse.json({ error: 'Invalid review data', details: error.issues }, { status: 400 })

        }

        console.error('Create review API error:', error)

        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

    }

}