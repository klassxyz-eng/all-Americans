import { createServerClient } from '@supabase/ssr'

import { NextResponse, type NextRequest } from 'next/server'



type CookieToSet = {

    name: string

    value: string

    options?: Record<string, unknown>

}



export async function updateSession(request: NextRequest) {

    let supabaseResponse = NextResponse.next({

        request,

    })



    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {

            cookies: {

                getAll() {

                    return request.cookies.getAll()

                },

                setAll(cookiesToSet: CookieToSet[]) {

                    cookiesToSet.forEach(({ name, value }: CookieToSet) => request.cookies.set(name, value))

                    supabaseResponse = NextResponse.next({

                        request,

                    })

                    cookiesToSet.forEach(({ name, value, options }: CookieToSet) =>

                        supabaseResponse.cookies.set(name, value, options as any)

                    )

                },

            },

        }

    )



    // IMPORTANT: Avoid writing any logic between createServerClient and

    // supabase.auth.getUser(). A simple mistake could make it very hard to debug

    // issues with users being randomly logged out.



    const {

        data: { user },

    } = await supabase.auth.getUser()



    // Admin API routes - return JSON 401/403 instead of HTML redirects
    const isAdminApiPath = request.nextUrl.pathname.startsWith('/api/admin')

    if (isAdminApiPath) {
        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const { data: profile, error: profileError } = await supabase
            .from('user_profiles')
            .select('role, is_active')
            .eq('id', user.id)
            .single()

        const isStaff =
            profile &&
            profile.is_active !== false &&
            (profile.role === 'admin' ||
                profile.role === 'store_keeper' ||
                profile.role === 'sales')

        if (profileError || !isStaff) {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            )
        }
    }

    // Admin / Staff routes - redirect if not authenticated or not staff

    const isAdminPath = request.nextUrl.pathname.startsWith('/admin')

    if (isAdminPath) {

        if (!user) {

            const url = request.nextUrl.clone()

            url.pathname = '/login'

            url.searchParams.set('redirect', request.nextUrl.pathname)

            return NextResponse.redirect(url)

        }

        const { data: profile, error: profileError } = await supabase

            .from('user_profiles')

            .select('role, is_active')

            .eq('id', user.id)

            .single()

        const isStaff =
            profile &&
            profile.is_active !== false &&
            (profile.role === 'admin' ||
                profile.role === 'store_keeper' ||
                profile.role === 'sales')

        if (profileError || !isStaff) {

            const url = request.nextUrl.clone()

            url.pathname = '/'

            return NextResponse.redirect(url)

        }

    }



    // Protected routes - redirect to login if not authenticated

    const protectedPaths = ['/account']

    const isProtectedPath = protectedPaths.some(path =>

        request.nextUrl.pathname.startsWith(path)

    )



    if (isProtectedPath && !user) {

        const url = request.nextUrl.clone()

        url.pathname = '/login'

        url.searchParams.set('redirect', request.nextUrl.pathname)

        return NextResponse.redirect(url)

    }



    // Redirect logged-in users away from auth pages

    const authPaths = ['/login', '/register']

    const isAuthPath = authPaths.some(path =>

        request.nextUrl.pathname.startsWith(path)

    )



    if (isAuthPath && user) {

        const { data: profile } = await supabase

            .from('user_profiles')

            .select('role')

            .eq('id', user.id)

            .single()



        const url = request.nextUrl.clone()

        url.pathname =
            profile?.role === 'admin'
                ? '/admin/dashboard'
                : profile?.role === 'store_keeper'
                ? '/admin/inventory'
                : profile?.role === 'sales'
                ? '/admin/pos'
                : '/account'

        return NextResponse.redirect(url)

    }



    return supabaseResponse

}

