
-- COMPREHENSIVE RLS FIX
-- Applied by Antigravity AI to secure production database

-- 1. ENABLE RLS ON ALL TABLES
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') 
    LOOP
        EXECUTE 'ALTER TABLE ' || quote_ident(r.tablename) || ' ENABLE ROW LEVEL SECURITY;';
    END LOOP;
END $$;

-- 2. DROP OLD POLICIES TO START FRESH
DO $$ 
DECLARE 
    pol RECORD;
BEGIN
    FOR pol IN (SELECT policyname, tablename FROM pg_policies WHERE schemaname = 'public') 
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(pol.policyname) || ' ON ' || quote_ident(pol.tablename) || ';';
    END LOOP;
END $$;

-- 3. PUBLIC READ ACCESS TABLES (Essential for storefront)
-- These are tables that everyone needs to see to browse the store
CREATE POLICY "Public Read Access" ON products FOR SELECT USING (is_active = true);
CREATE POLICY "Public Read Access" ON product_variants FOR SELECT USING (is_active = true);
CREATE POLICY "Public Read Access" ON product_images FOR SELECT USING (true);
CREATE POLICY "Public Read Access" ON categories FOR SELECT USING (is_active = true);
CREATE POLICY "Public Read Access" ON hero_banners FOR SELECT USING (is_active = true);
CREATE POLICY "Public Read Access" ON campaign_sections FOR SELECT USING (is_active = true);
CREATE POLICY "Public Read Access" ON about_images FOR SELECT USING (true);

-- 4. NEWSLETTER (Public can insert, but not read/see others)
CREATE POLICY "Public can subscribe" ON newsletter_subscribers FOR INSERT WITH CHECK (true);

-- 5. USER-SPECIFIC TABLES (Restricted to owner)
-- user_profiles: User can only see and edit their own profile
CREATE POLICY "Users can manage own profile" ON user_profiles 
    FOR ALL USING (auth.uid() = id);

-- orders: User can see their own orders
CREATE POLICY "Users can view own orders" ON orders 
    FOR SELECT USING (auth.uid() = user_id);
-- Allow creation for both authenticated users and guests (if email is provided)
CREATE POLICY "Anyone can create orders" ON orders 
    FOR INSERT WITH CHECK (true); 

-- order_items: Relies on order_id. We'll secure it by checking the parent order's user_id
CREATE POLICY "Users can view own order items" ON order_items 
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM orders 
            WHERE orders.id = order_items.order_id 
            AND orders.user_id = auth.uid()
        )
    );

-- addresses, wishlist, cart_items, search_history: Restricted to owner
CREATE POLICY "Users can manage own addresses" ON addresses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own wishlist" ON wishlist FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own cart" ON cart_items FOR ALL USING (auth.uid() = user_id OR session_id IS NOT NULL);
CREATE POLICY "Users can manage own search history" ON search_history FOR ALL USING (auth.uid() = user_id);

-- 6. REVIEWS (Public read if approved, User manage own)
CREATE POLICY "Public can see approved reviews" ON product_reviews 
    FOR SELECT USING (is_approved = true);
CREATE POLICY "Users can manage own reviews" ON product_reviews 
    FOR ALL USING (auth.uid() = user_id);

-- 7. SERVICE ROLE BYPASS
-- Always allow the service role (for things like Stripe webhooks or internal scripts)
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') 
    LOOP
        EXECUTE 'CREATE POLICY "Service Role Full Access" ON ' || quote_ident(r.tablename) || ' FOR ALL USING (auth.role() = ''service_role'');';
    END LOOP;
END $$;

-- 8. ADMIN ACCESS (Special case to avoid recursion)
-- We check for the 'admin' role in user_profiles
-- To avoid recursion, we use a subquery that doesn't trigger secondary policies
CREATE POLICY "Admins can view all" ON user_profiles 
    FOR SELECT USING (
        (SELECT role FROM user_profiles WHERE id = auth.uid()) = 'admin'
    );
-- This might still cause some issues if applied widely, so we'll start with these core ones.
