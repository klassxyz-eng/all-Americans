import { createClient } from '@supabase/supabase-js'
import { Database } from '../database.types'

// Admin client that bypasses RLS for server-side admin operations
export function createAdminClient() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey =
        process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl) {
        throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL environment variable')
    }

    if (!serviceRoleKey) {
        throw new Error(
            'Missing SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY environment variable'
        )
    }

    return createClient<Database>(supabaseUrl, serviceRoleKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    })
}
