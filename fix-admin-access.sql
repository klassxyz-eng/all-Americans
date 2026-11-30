-- Fix Admin Dashboard Access Issues
-- Run this SQL in your Supabase SQL Editor

-- =====================================================
-- 1. RESTORE ADMIN ACCESS POLICIES
-- =====================================================

-- First, let's check what policies currently exist
SELECT tablename, policyname, cmd, qual 
FROM pg_policies 
WHERE tablename = 'user_profiles';

-- Drop the restrictive policies that might be blocking admin access
DROP POLICY IF EXISTS "Admins can read all profiles" ON user_profiles;

-- Recreate admin policies with proper permissions
CREATE POLICY "Admins can read all profiles" ON user_profiles
    FOR SELECT 
    USING (
        -- Allow users to read their own profile
        auth.uid() = id 
        OR 
        -- Allow admins to read all profiles
        EXISTS (
            SELECT 1 FROM user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- Ensure admins can update all profiles
DROP POLICY IF EXISTS "Admins can update all profiles" ON user_profiles;
CREATE POLICY "Admins can update all profiles" ON user_profiles
    FOR UPDATE 
    USING (
        -- Allow users to update their own profile
        auth.uid() = id 
        OR 
        -- Allow admins to update all profiles
        EXISTS (
            SELECT 1 FROM user_profiles up
            WHERE up.id = auth.uid() AND up.role = 'admin'
        )
    );

-- =====================================================
-- 2. ENSURE ADMIN ROLE IS PROPERLY SET
-- =====================================================

-- Check if your admin user has the correct role
-- Replace 'your-admin-email@example.com' with your actual admin email
SELECT 
    up.id,
    up.email,
    up.role,
    up.is_active,
    au.email as auth_email
FROM user_profiles up
JOIN auth.users au ON au.id = up.id
WHERE up.email ILIKE '%admin%' OR up.role = 'admin'
ORDER BY up.created_at;

-- If you need to set a user as admin, uncomment and modify this:
-- UPDATE user_profiles 
-- SET role = 'admin', is_active = true 
-- WHERE email = 'your-admin-email@example.com';

-- =====================================================
-- 3. FIX OTHER ADMIN-RELATED POLICIES
-- =====================================================

-- Ensure orders policies allow admin access
DROP POLICY IF EXISTS "Admins can manage all orders" ON orders;
CREATE POLICY "Admins can manage all orders" ON orders
    FOR ALL 
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Ensure products policies allow admin access (if products table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'products') THEN
        -- Drop existing admin policy if it exists
        DROP POLICY IF EXISTS "Admins can manage all products" ON products;
        
        -- Create admin policy for products
        CREATE POLICY "Admins can manage all products" ON products
            FOR ALL 
            USING (
                EXISTS (
                    SELECT 1 FROM user_profiles 
                    WHERE id = auth.uid() AND role = 'admin'
                )
            );
    END IF;
END $$;

-- Ensure categories policies allow admin access (if categories table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'categories') THEN
        -- Drop existing admin policy if it exists
        DROP POLICY IF EXISTS "Admins can manage all categories" ON categories;
        
        -- Create admin policy for categories
        CREATE POLICY "Admins can manage all categories" ON categories
            FOR ALL 
            USING (
                EXISTS (
                    SELECT 1 FROM user_profiles 
                    WHERE id = auth.uid() AND role = 'admin'
                )
            );
    END IF;
END $$;

-- =====================================================
-- 4. VERIFICATION QUERIES
-- =====================================================

-- Check current policies
SELECT 
    tablename, 
    policyname, 
    cmd,
    CASE 
        WHEN qual IS NOT NULL THEN 'Has conditions'
        ELSE 'No conditions'
    END as has_conditions
FROM pg_policies 
WHERE tablename IN ('user_profiles', 'orders', 'products', 'categories')
ORDER BY tablename, policyname;

-- Check admin users
SELECT 
    id,
    email,
    role,
    is_active,
    created_at
FROM user_profiles 
WHERE role = 'admin'
ORDER BY created_at;

-- Success message
SELECT 'Admin access policies have been restored. Please try logging into the admin dashboard again.' AS status;