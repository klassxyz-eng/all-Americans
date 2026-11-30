'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'

async function getSiteUrl(): Promise<string> {
    return (
        process.env.NEXT_PUBLIC_APP_URL ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        (process.env.NEXT_PUBLIC_VERCEL_URL
            ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
            : null) ||
        (await headers()).get('origin') ||
        'http://localhost:3000'
    ).replace(/\/$/, '')
}

export async function signOut() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    revalidatePath('/', 'layout')
    redirect('/login')
}

export async function signInWithEmail(params: {
    email: string
    password: string
    redirectTo?: string | null
}) {
    const supabase = await createClient()
    const email = params.email.trim().toLowerCase()

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: params.password,
    })

    if (error) {
        return { error: error.message }
    }

    let userRole = 'user'
    const user = data.user

    if (user) {
        const { data: existingProfile } = await (supabase as any)
            .from('user_profiles')
            .select('id, login_count, role')
            .eq('id', user.id)
            .single()

        if (!existingProfile) {
            await (supabase as any).from('user_profiles').insert({
                id: user.id,
                email: user.email!,
                first_name: user.user_metadata?.first_name || '',
                last_name: user.user_metadata?.last_name || '',
                email_verified: Boolean(user.email_confirmed_at),
                role: 'user',
                is_active: true,
                login_count: 1,
                last_login: new Date().toISOString(),
            })
        } else {
            userRole = existingProfile.role || 'user'
            await (supabase as any)
                .from('user_profiles')
                .update({
                    last_login: new Date().toISOString(),
                    login_count: (existingProfile.login_count || 0) + 1,
                })
                .eq('id', user.id)
        }
    }

    revalidatePath('/', 'layout')

    const safeRedirect =
        params.redirectTo && params.redirectTo.startsWith('/') && !params.redirectTo.startsWith('//')
            ? params.redirectTo
            : null

    const isStaff =
        userRole === 'admin' || userRole === 'store_keeper' || userRole === 'sales'

    const defaultStaffDestination =
        userRole === 'sales'
            ? '/admin/pos'
            : userRole === 'store_keeper'
            ? '/admin/inventory'
            : '/admin/dashboard'

    const destination = isStaff
        ? safeRedirect && safeRedirect !== '/account'
            ? safeRedirect
            : defaultStaffDestination
        : safeRedirect || '/account'

    return { success: true, redirectTo: destination }
}

export async function signUpWithEmail(params: {
    firstName: string
    lastName: string
    email: string
    password: string
}) {
    const supabase = await createClient()
    const siteUrl = await getSiteUrl()
    const email = params.email.trim().toLowerCase()
    const firstName = params.firstName.trim()
    const lastName = params.lastName.trim()

    const { data, error } = await supabase.auth.signUp({
        email,
        password: params.password,
        options: {
            emailRedirectTo: `${siteUrl}/auth/callback`,
            data: {
                first_name: firstName,
                last_name: lastName,
                full_name: `${firstName} ${lastName}`.trim(),
            },
        },
    })

    if (error) {
        return { error: error.message }
    }

    if (data.user && data.session) {
        await (supabase as any).from('user_profiles').upsert(
            {
                id: data.user.id,
                email,
                first_name: firstName,
                last_name: lastName,
                email_verified: Boolean(data.user.email_confirmed_at),
                role: 'user',
                is_active: true,
                login_count: 1,
                last_login: new Date().toISOString(),
            },
            { onConflict: 'id' }
        )

        revalidatePath('/', 'layout')
        return {
            success: true,
            requiresEmailConfirmation: false,
            redirectTo: '/account',
        }
    }

    return {
        success: true,
        requiresEmailConfirmation: true,
    }
}

export async function requestPasswordReset(email: string) {
    const supabase = await createClient()
    const siteUrl = await getSiteUrl()

    const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        {
            redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
        }
    )

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

export async function updatePassword(password: string) {
    const supabase = await createClient()
    const { error } = await supabase.auth.updateUser({ password })

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/', 'layout')
    return { success: true }
}
