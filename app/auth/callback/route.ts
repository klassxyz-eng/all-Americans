import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function getRedirectOrigin(request: Request): string {
    const { origin } = new URL(request.url)

    // 1. Prefer the explicitly configured app URL (production-ready)
    if (process.env.NEXT_PUBLIC_APP_URL) {
        return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '')
    }
    if (process.env.NEXT_PUBLIC_SITE_URL) {
        return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
    }
    if (process.env.NEXT_PUBLIC_VERCEL_URL) {
        return `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
    }

    // 2. In production, trust the forwarded host from the load balancer
    const forwardedHost = request.headers.get('x-forwarded-host')
    if (forwardedHost) {
        const proto = request.headers.get('x-forwarded-proto') || 'https'
        return `${proto}://${forwardedHost}`
    }

    // 3. Fallback to the request origin
    return origin
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    // if "next" is in param, use it as the redirect URL
    const next = searchParams.get('next') ?? '/'
    const redirectOrigin = getRedirectOrigin(request)

    if (code) {
        const supabase = await createClient()
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error) {
            // Get the authenticated user
            const { data: { user } } = await supabase.auth.getUser()
            
            let userRole = 'user'

            if (user) {
                // Check if user profile exists
                const profileResult = await (supabase as any)
                    .from('user_profiles')
                    .select('id, login_count, role')
                    .eq('id', user.id)
                    .single()

                const existingProfile = profileResult.data as { id: string; login_count: number; role: string } | null

                // Create profile if it doesn't exist (for OAuth users)
                if (!existingProfile) {
                    const { error: profileError } = await (supabase as any)
                        .from('user_profiles')
                        .insert({
                            id: user.id,
                            email: user.email!,
                            first_name: user.user_metadata?.full_name?.split(' ')[0] || user.user_metadata?.name?.split(' ')[0] || '',
                            last_name: user.user_metadata?.full_name?.split(' ').slice(1).join(' ') || user.user_metadata?.name?.split(' ').slice(1).join(' ') || '',
                            avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture,
                            email_verified: true, // OAuth users are pre-verified
                            role: 'user',
                            is_active: true,
                            login_count: 1,
                            last_login: new Date().toISOString()
                        })

                    if (profileError) {
                        console.error('Error creating user profile:', profileError)
                    }
                } else {
                    userRole = existingProfile.role || 'user'

                    // Update login info for existing users
                    try {
                        const { error: updateError } = await (supabase as any)
                            .from('user_profiles')
                            .update({
                                last_login: new Date().toISOString(),
                                login_count: (existingProfile.login_count || 0) + 1
                            })
                            .eq('id', user.id)

                        if (updateError) {
                            console.error('Error updating user profile:', updateError)
                        }
                    } catch (error) {
                        console.error('Error in profile update:', error)
                    }
                }
            }

            // Redirect based on role
            if (userRole === 'admin') {
                return NextResponse.redirect(`${redirectOrigin}/admin/dashboard`)
            }

            return NextResponse.redirect(`${redirectOrigin}${next}`)
        }
    }

    // return the user to an error page with instructions
    return NextResponse.redirect(`${redirectOrigin}/auth/auth-code-error`)
}
