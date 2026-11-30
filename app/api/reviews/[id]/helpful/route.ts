import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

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

        const { isHelpful } = await request.json()

        if (typeof isHelpful !== 'boolean') {
            return NextResponse.json({ error: 'isHelpful must be a boolean' }, { status: 400 })
        }

        // Check if user already voted on this review
        const { data: existingVote } = await (supabase as any)
            .from('review_helpfulness')
            .select('id, is_helpful')
            .eq('review_id', params.id)
            .eq('user_id', user.id)
            .single()

        if (existingVote) {
            if (existingVote.is_helpful === isHelpful) {
                // Same vote - remove it (toggle off)
                const { error } = await (supabase as any)
                    .from('review_helpfulness')
                    .delete()
                    .eq('id', existingVote.id)

                if (error) {
                    console.error('Error removing vote:', error)
                    return NextResponse.json({ error: 'Failed to remove vote' }, { status: 500 })
                }

                return NextResponse.json({ message: 'Vote removed' })
            } else {
                // Different vote - update it
                const { error } = await (supabase as any)
                    .from('review_helpfulness')
                    .update({ is_helpful: isHelpful })
                    .eq('id', existingVote.id)

                if (error) {
                    console.error('Error updating vote:', error)
                    return NextResponse.json({ error: 'Failed to update vote' }, { status: 500 })
                }

                return NextResponse.json({ message: 'Vote updated' })
            }
        } else {
            // New vote
            const { error } = await (supabase as any)
                .from('review_helpfulness')
                .insert({
                    review_id: params.id,
                    user_id: user.id,
                    is_helpful: isHelpful
                })

            if (error) {
                console.error('Error creating vote:', error)
                return NextResponse.json({ error: 'Failed to create vote' }, { status: 500 })
            }

            return NextResponse.json({ message: 'Vote recorded' })
        }

    } catch (error) {
        console.error('Helpfulness API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}