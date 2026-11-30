import { createClient } from "@/lib/supabase/client"

export const authService = {
    async signOut() {
        const supabase = createClient()

        const { error } = await supabase.auth.signOut()

        if (error) {
            throw new Error(error.message)
        }
    },
}
