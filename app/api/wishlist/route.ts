import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ authenticated: false, productIds: [] })
    }

    const { data, error } = await (supabase as any)
      .from('wishlist')
      .select('product_id, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching wishlist:', error)
      return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 })
    }

    return NextResponse.json({
      authenticated: true,
      items: (data || []).map((row: any) => ({
        productId: row.product_id,
        addedAt: row.created_at || new Date().toISOString(),
      })),
    })
  } catch (error) {
    console.error('Wishlist GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ synced: false })
    }

    const body = await request.json().catch(() => null)
    const productIds: string[] = Array.isArray(body?.productIds)
      ? body.productIds.map(String).filter(Boolean)
      : body?.productId
        ? [String(body.productId)]
        : []

    if (productIds.length === 0) {
      return NextResponse.json({ synced: true })
    }

    const rows = productIds.map((productId) => ({
      user_id: user.id,
      product_id: productId,
    }))

    const { error } = await (supabase as any)
      .from('wishlist')
      .upsert(rows, { onConflict: 'user_id,product_id', ignoreDuplicates: true })

    if (error) {
      // Fallback to individual inserts if no unique constraint on (user_id, product_id)
      for (const row of rows) {
        const { data: existing } = await (supabase as any)
          .from('wishlist')
          .select('id')
          .eq('user_id', row.user_id)
          .eq('product_id', row.product_id)
          .maybeSingle()

        if (!existing) {
          await (supabase as any).from('wishlist').insert(row)
        }
      }
    }

    return NextResponse.json({ synced: true })
  } catch (error) {
    console.error('Wishlist POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ synced: false })
    }

    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')

    if (productId) {
      await (supabase as any)
        .from('wishlist')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId)
    } else {
      await (supabase as any)
        .from('wishlist')
        .delete()
        .eq('user_id', user.id)
    }

    return NextResponse.json({ synced: true })
  } catch (error) {
    console.error('Wishlist DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
