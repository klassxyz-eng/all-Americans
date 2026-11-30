-- Fix RLS Policies for Hero Banners
-- Run this SQL in your Supabase SQL Editor

-- Drop existing policies
DROP POLICY IF EXISTS "Enable all operations for authenticated users" ON hero_banners;
DROP POLICY IF EXISTS "Enable read access for all users" ON hero_banners;

-- Create new policies that work properly
-- Allow public read access for active banners
CREATE POLICY "Public read access for active banners" ON hero_banners
    FOR SELECT USING (is_active = true);

-- Allow service role full access (for API operations)
CREATE POLICY "Service role full access" ON hero_banners
    FOR ALL USING (true);

-- Allow authenticated users full access (for admin operations)
CREATE POLICY "Authenticated users full access" ON hero_banners
    FOR ALL USING (auth.role() = 'authenticated');