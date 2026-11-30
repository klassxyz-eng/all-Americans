-- OAuth and Social Authentication Setup for KLASS
-- Run this SQL in your Supabase SQL Editor after configuring OAuth providers

-- =====================================================
-- 1. VERIFY USER PROFILES TABLE STRUCTURE
-- =====================================================
-- Check if user_profiles table has all required columns for OAuth
DO $$ 
BEGIN
    -- Add columns if they don't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_profiles' AND column_name = 'avatar_url') THEN
        ALTER TABLE user_profiles ADD COLUMN avatar_url TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_profiles' AND column_name = 'email_verified') THEN
        ALTER TABLE user_profiles ADD COLUMN email_verified BOOLEAN DEFAULT FALSE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_profiles' AND column_name = 'last_login') THEN
        ALTER TABLE user_profiles ADD COLUMN last_login TIMESTAMP WITH TIME ZONE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_profiles' AND column_name = 'login_count') THEN
        ALTER TABLE user_profiles ADD COLUMN login_count INTEGER DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_profiles' AND column_name = 'is_active') THEN
        ALTER TABLE user_profiles ADD COLUMN is_active BOOLEAN DEFAULT TRUE;
    END IF;
END $$;

-- =====================================================
-- 2. ENSURE GUEST CHECKOUT SUPPORT
-- =====================================================
-- Verify orders table allows NULL user_id for guest orders
DO $$
BEGIN
    -- Check if orders table exists and user_id can be NULL
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'orders') THEN
        -- Make sure user_id can be NULL for guest orders
        ALTER TABLE orders ALTER COLUMN user_id DROP NOT NULL;
        
        -- Ensure email is required for guest orders
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'email') THEN
            ALTER TABLE orders ADD COLUMN email TEXT NOT NULL;
        END IF;
    END IF;
END $$;

-- =====================================================
-- 3. ROW LEVEL SECURITY POLICIES FOR OAUTH
-- =====================================================

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;

-- Enable RLS on user_profiles if not already enabled
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can insert their own profile (needed for OAuth signup)
CREATE POLICY "Users can insert own profile" ON user_profiles
    FOR INSERT 
    WITH CHECK (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE 
    USING (auth.uid() = id);

-- Policy: Users can read their own profile
CREATE POLICY "Users can read own profile" ON user_profiles
    FOR SELECT 
    USING (auth.uid() = id);

-- Policy: Admins can read all profiles
CREATE POLICY "Admins can read all profiles" ON user_profiles
    FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- =====================================================
-- 4. GUEST ORDER POLICIES
-- =====================================================

-- Enable RLS on orders if not already enabled
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Drop existing order policies to avoid conflicts
DROP POLICY IF EXISTS "Users can view own orders" ON orders;
DROP POLICY IF EXISTS "Users can create orders" ON orders;
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;

-- Policy: Users can view their own orders (authenticated)
CREATE POLICY "Users can view own orders" ON orders
    FOR SELECT 
    USING (user_id = auth.uid());

-- Policy: Users can create orders (both authenticated and guest)
CREATE POLICY "Users can create orders" ON orders
    FOR INSERT 
    WITH CHECK (
        -- Either authenticated user creating their own order
        (auth.uid() IS NOT NULL AND user_id = auth.uid()) OR
        -- Or guest order (no user_id, but email required)
        (user_id IS NULL AND email IS NOT NULL)
    );

-- Policy: Admins can view all orders
CREATE POLICY "Admins can view all orders" ON orders
    FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- =====================================================
-- 5. FUNCTION TO HANDLE OAUTH USER CREATION
-- =====================================================

-- Function to automatically create user profile for OAuth users
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Only create profile if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM user_profiles WHERE id = NEW.id) THEN
        INSERT INTO user_profiles (
            id,
            email,
            first_name,
            last_name,
            avatar_url,
            email_verified,
            role,
            is_active,
            login_count,
            last_login
        ) VALUES (
            NEW.id,
            NEW.email,
            COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
            '',
            NEW.raw_user_meta_data->>'avatar_url',
            CASE WHEN NEW.email_confirmed_at IS NOT NULL THEN TRUE ELSE FALSE END,
            'customer',
            TRUE,
            1,
            NOW()
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for automatic profile creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =====================================================
-- 6. VERIFICATION QUERIES
-- =====================================================

-- Check user_profiles table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'user_profiles' 
ORDER BY ordinal_position;

-- Check orders table structure for guest support
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'orders' 
ORDER BY ordinal_position;

-- Check RLS policies
SELECT 
    tablename, 
    policyname, 
    permissive, 
    roles, 
    cmd, 
    qual
FROM pg_policies 
WHERE tablename IN ('user_profiles', 'orders');

-- Success message
SELECT 'OAuth setup completed successfully! You can now configure OAuth providers in Supabase Dashboard.' AS status;