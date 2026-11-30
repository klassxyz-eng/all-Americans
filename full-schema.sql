-- ============================================================================
-- FULL DATABASE SCHEMA (CLEAN - NO CLIENT DATA)
-- Extracted from production schema, updated for Monime (SLE) & Email/Password
-- ============================================================================

-- ============================================================================
-- 1. TABLES (ordered by foreign key dependencies)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.categories (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    name character varying(100) NOT NULL,
    slug character varying(100) NOT NULL,
    description text,
    image_url text,
    parent_id uuid,
    display_order integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT categories_pkey PRIMARY KEY (id),
    CONSTRAINT categories_slug_key UNIQUE (slug),
    CONSTRAINT categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.categories(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.products (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    name character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    description text,
    short_description character varying(500),
    base_price numeric(10,2) NOT NULL,
    compare_at_price numeric(10,2),
    category_id uuid,
    brand character varying(100),
    sku character varying(100),
    material text,
    care_instructions text,
    is_featured boolean DEFAULT false,
    is_new_arrival boolean DEFAULT false,
    is_best_seller boolean DEFAULT false,
    is_active boolean DEFAULT true,
    meta_title character varying(255),
    meta_description text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    search_vector tsvector,
    view_count integer DEFAULT 0,
    review_count integer DEFAULT 0,
    average_rating numeric(3,2) DEFAULT 0.00,
    is_shop boolean DEFAULT false,
    weight numeric,
    length numeric,
    width numeric,
    height numeric,
    weight_unit text DEFAULT 'LB'::text,
    dimension_unit text DEFAULT 'IN'::text,
    CONSTRAINT products_pkey PRIMARY KEY (id),
    CONSTRAINT products_slug_key UNIQUE (slug),
    CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.product_images (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL,
    url text NOT NULL,
    alt_text character varying(255),
    display_order integer DEFAULT 0,
    is_primary boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT product_images_pkey PRIMARY KEY (id),
    CONSTRAINT product_images_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.product_variants (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL,
    size character varying(20),
    color character varying(50),
    color_hex character varying(7),
    sku character varying(100),
    price_adjustment numeric(10,2) DEFAULT 0,
    stock_quantity integer DEFAULT 0,
    low_stock_threshold integer DEFAULT 5,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT product_variants_pkey PRIMARY KEY (id),
    CONSTRAINT product_variants_product_id_size_color_key UNIQUE (product_id, size, color),
    CONSTRAINT product_variants_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.user_profiles (
    id uuid NOT NULL,
    email character varying(255),
    first_name character varying(100),
    last_name character varying(100),
    phone character varying(20),
    avatar_url text,
    date_of_birth date,
    preferences jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    role text NOT NULL DEFAULT 'user'::text,
    email_verified boolean DEFAULT false,
    last_login timestamp with time zone,
    login_count integer DEFAULT 0,
    is_active boolean DEFAULT true,
    CONSTRAINT user_profiles_pkey PRIMARY KEY (id),
    CONSTRAINT user_profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,
    CONSTRAINT user_profiles_role_check CHECK (role = ANY (ARRAY['user'::text, 'admin'::text]))
);

CREATE TABLE IF NOT EXISTS public.addresses (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    label character varying(50) DEFAULT 'Home'::character varying,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    company character varying(100),
    address_line_1 character varying(255) NOT NULL,
    address_line_2 character varying(255),
    city character varying(100) NOT NULL,
    state character varying(100),
    postal_code character varying(20) NOT NULL,
    country character varying(100) NOT NULL DEFAULT 'Sierra Leone'::character varying,
    phone character varying(20),
    is_default_shipping boolean DEFAULT false,
    is_default_billing boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT addresses_pkey PRIMARY KEY (id),
    CONSTRAINT addresses_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.cart_items (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid,
    session_id character varying(255),
    product_id uuid NOT NULL,
    variant_id uuid,
    quantity integer NOT NULL DEFAULT 1,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT cart_items_pkey PRIMARY KEY (id),
    CONSTRAINT cart_items_quantity_check CHECK (quantity > 0),
    CONSTRAINT cart_user_or_session CHECK ((user_id IS NOT NULL) OR (session_id IS NOT NULL)),
    CONSTRAINT cart_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE,
    CONSTRAINT cart_items_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
    CONSTRAINT cart_items_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES public.product_variants(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.orders (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    order_number character varying(50) NOT NULL,
    user_id uuid,
    email character varying(255) NOT NULL,
    status character varying(50) DEFAULT 'pending'::character varying,
    subtotal numeric(10,2) NOT NULL,
    shipping_cost numeric(10,2) DEFAULT 0,
    tax_amount numeric(10,2) DEFAULT 0,
    discount_amount numeric(10,2) DEFAULT 0,
    total numeric(10,2) NOT NULL,
    currency character varying(3) DEFAULT 'SLE'::character varying,
    shipping_method character varying(100),
    shipping_address jsonb NOT NULL,
    billing_address jsonb NOT NULL,
    payment_method character varying(50),
    payment_intent_id character varying(255),
    notes text,
    shipped_at timestamp with time zone,
    delivered_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    tracking_number text,
    carrier text DEFAULT 'Local Delivery'::text,
    shipping_label_url text,
    fedex_service_type text,
    estimated_delivery_date timestamp with time zone,
    lookup_token uuid DEFAULT gen_random_uuid(),
    inventory_deducted_at timestamp with time zone,
    CONSTRAINT orders_pkey PRIMARY KEY (id),
    CONSTRAINT orders_order_number_key UNIQUE (order_number),
    CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL,
    CONSTRAINT orders_status_check CHECK (
        (status)::text = ANY (
            ARRAY[
                'pending'::text,
                'paid'::text,
                'payment_failed'::text,
                'processing'::text,
                'shipped'::text,
                'delivered'::text,
                'canceled'::text,
                'cancelled'::text,
                'refunded'::text
            ]
        )
    )
);

CREATE TABLE IF NOT EXISTS public.order_items (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL,
    product_id uuid,
    variant_id uuid,
    product_name character varying(255) NOT NULL,
    product_image text,
    size character varying(20),
    color character varying(50),
    quantity integer NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    total_price numeric(10,2) NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT order_items_pkey PRIMARY KEY (id),
    CONSTRAINT order_items_quantity_check CHECK (quantity > 0),
    CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE,
    CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL,
    CONSTRAINT order_items_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES public.product_variants(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.product_reviews (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL,
    user_id uuid,
    rating integer NOT NULL,
    title character varying(200),
    comment text,
    is_verified_purchase boolean DEFAULT false,
    is_approved boolean DEFAULT true,
    helpful_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT product_reviews_pkey PRIMARY KEY (id),
    CONSTRAINT product_reviews_rating_check CHECK ((rating >= 1) AND (rating <= 5)),
    CONSTRAINT product_reviews_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE,
    CONSTRAINT product_reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.review_helpfulness (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    review_id uuid NOT NULL,
    user_id uuid NOT NULL,
    is_helpful boolean NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT review_helpfulness_pkey PRIMARY KEY (id),
    CONSTRAINT review_helpfulness_review_id_user_id_key UNIQUE (review_id, user_id),
    CONSTRAINT review_helpfulness_review_id_fkey FOREIGN KEY (review_id) REFERENCES public.product_reviews(id) ON DELETE CASCADE,
    CONSTRAINT review_helpfulness_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.search_history (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid,
    search_query text NOT NULL,
    results_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT search_history_pkey PRIMARY KEY (id),
    CONSTRAINT search_history_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.wishlist (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    product_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT wishlist_pkey PRIMARY KEY (id),
    CONSTRAINT wishlist_user_id_product_id_key UNIQUE (user_id, product_id),
    CONSTRAINT wishlist_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE,
    CONSTRAINT wishlist_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.hero_banners (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    title character varying(255) NOT NULL,
    subtitle character varying(255) NOT NULL,
    description text,
    image_url text,
    cta_text character varying(100) NOT NULL,
    cta_link character varying(500) NOT NULL,
    display_order integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    video_url text,
    media_type text,
    CONSTRAINT hero_banners_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS public.campaign_sections (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    position_key text NOT NULL,
    title text NOT NULL,
    subtitle text NOT NULL,
    description text,
    media_url text,
    media_type text,
    cta_text text,
    cta_link text,
    image_position text DEFAULT 'left'::text,
    theme text DEFAULT 'light'::text,
    display_order integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT campaign_sections_pkey PRIMARY KEY (id),
    CONSTRAINT campaign_sections_position_key_key UNIQUE (position_key)
);

CREATE TABLE IF NOT EXISTS public.about_images (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    position_key text NOT NULL,
    image_url text NOT NULL,
    alt_text text,
    source_type text NOT NULL DEFAULT 'url'::text,
    storage_path text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT about_images_pkey PRIMARY KEY (id),
    CONSTRAINT about_images_position_key_key UNIQUE (position_key),
    CONSTRAINT about_images_source_type_check CHECK (source_type = ANY (ARRAY['url'::text, 'upload'::text]))
);

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    email text NOT NULL,
    subscribed_at timestamp with time zone DEFAULT now(),
    is_active boolean DEFAULT true,
    CONSTRAINT newsletter_subscribers_pkey PRIMARY KEY (id),
    CONSTRAINT newsletter_subscribers_email_key UNIQUE (email)
);

-- ============================================================================
-- 2. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_addresses_user ON public.addresses USING btree (user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_session ON public.cart_items USING btree (session_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_user ON public.cart_items USING btree (user_id);
CREATE INDEX IF NOT EXISTS idx_categories_parent ON public.categories USING btree (parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories USING btree (slug);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items USING btree (order_id);
CREATE INDEX IF NOT EXISTS idx_orders_created ON public.orders USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_number ON public.orders USING btree (order_number);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders USING btree (status);
CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders USING btree (user_id);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images USING btree (product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_product ON public.product_variants USING btree (product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_stock ON public.product_variants USING btree (stock_quantity);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products USING btree (is_active) WHERE (is_active = true);
CREATE INDEX IF NOT EXISTS idx_products_best_seller ON public.products USING btree (is_best_seller) WHERE (is_best_seller = true);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products USING btree (category_id);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products USING btree (is_featured) WHERE (is_featured = true);
CREATE INDEX IF NOT EXISTS idx_products_new_arrival ON public.products USING btree (is_new_arrival) WHERE (is_new_arrival = true);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products USING btree (slug);
CREATE INDEX IF NOT EXISTS products_rating_idx ON public.products USING btree (average_rating DESC);
CREATE INDEX IF NOT EXISTS products_search_idx ON public.products USING gin (search_vector);
CREATE INDEX IF NOT EXISTS products_view_count_idx ON public.products USING btree (view_count DESC);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles USING btree (email);
CREATE INDEX IF NOT EXISTS idx_wishlist_user ON public.wishlist USING btree (user_id);

-- ============================================================================
-- 3. FUNCTIONS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_about_images_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
$$;

CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS text
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
    new_order_number TEXT;
BEGIN
    new_order_number := 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
    RETURN new_order_number;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_order_number()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
    IF NEW.order_number IS NULL THEN
        NEW.order_number := generate_order_number();
    END IF;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.decrement_order_inventory(p_order_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_deducted_at TIMESTAMPTZ;
    item RECORD;
BEGIN
    SELECT inventory_deducted_at INTO v_deducted_at
    FROM public.orders
    WHERE id = p_order_id
    FOR UPDATE;

    IF NOT FOUND OR v_deducted_at IS NOT NULL THEN
        RETURN FALSE;
    END IF;

    FOR item IN
        SELECT variant_id, quantity
        FROM public.order_items
        WHERE order_id = p_order_id AND variant_id IS NOT NULL
    LOOP
        UPDATE public.product_variants
        SET stock_quantity = GREATEST(0, COALESCE(stock_quantity, 0) - item.quantity),
            updated_at = NOW()
        WHERE id = item.variant_id;
    END LOOP;

    UPDATE public.orders
    SET inventory_deducted_at = NOW(),
        updated_at = NOW()
    WHERE id = p_order_id;

    RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.restore_order_inventory(p_order_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_deducted_at TIMESTAMPTZ;
    item RECORD;
BEGIN
    SELECT inventory_deducted_at INTO v_deducted_at
    FROM public.orders
    WHERE id = p_order_id
    FOR UPDATE;

    IF NOT FOUND OR v_deducted_at IS NULL THEN
        RETURN FALSE;
    END IF;

    FOR item IN
        SELECT variant_id, quantity
        FROM public.order_items
        WHERE order_id = p_order_id AND variant_id IS NOT NULL
    LOOP
        UPDATE public.product_variants
        SET stock_quantity = COALESCE(stock_quantity, 0) + item.quantity,
            updated_at = NOW()
        WHERE id = item.variant_id;
    END LOOP;

    UPDATE public.orders
    SET inventory_deducted_at = NULL,
        updated_at = NOW()
    WHERE id = p_order_id;

    RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    full_name text;
    derived_first text;
    derived_last text;
BEGIN
    full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', '');
    derived_first := COALESCE(
        NULLIF(NEW.raw_user_meta_data->>'first_name', ''),
        NULLIF(split_part(full_name, ' ', 1), ''),
        ''
    );
    derived_last := COALESCE(
        NULLIF(NEW.raw_user_meta_data->>'last_name', ''),
        NULLIF(regexp_replace(full_name, '^\S+\s*', ''), ''),
        ''
    );

    IF NOT EXISTS (SELECT 1 FROM public.user_profiles WHERE id = NEW.id) THEN
        INSERT INTO public.user_profiles (
            id, email, first_name, last_name, avatar_url,
            email_verified, role, is_active, login_count, last_login
        ) VALUES (
            NEW.id,
            NEW.email,
            derived_first,
            derived_last,
            COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture'),
            CASE WHEN NEW.email_confirmed_at IS NOT NULL THEN TRUE ELSE FALSE END,
            'user',
            TRUE,
            1,
            NOW()
        );
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_product_search_vector()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.search_vector :=
        setweight(to_tsvector('english', COALESCE(NEW.name, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.brand, '')), 'C') ||
        setweight(to_tsvector('english', COALESCE(NEW.material, '')), 'D');
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_product_rating_stats()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE public.products
    SET
        review_count = (
            SELECT COUNT(*)
            FROM public.product_reviews
            WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
            AND is_approved = TRUE
        ),
        average_rating = COALESCE((
            SELECT ROUND(AVG(rating)::numeric, 2)
            FROM public.product_reviews
            WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
            AND is_approved = TRUE
        ), 0.00)
    WHERE id = COALESCE(NEW.product_id, OLD.product_id);

    RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE OR REPLACE FUNCTION public.update_review_helpfulness_count()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE public.product_reviews
    SET helpful_count = (
        SELECT COUNT(*)
        FROM public.review_helpfulness
        WHERE review_id = COALESCE(NEW.review_id, OLD.review_id)
        AND is_helpful = TRUE
    )
    WHERE id = COALESCE(NEW.review_id, OLD.review_id);

    RETURN COALESCE(NEW, OLD);
END;
$$;

-- ============================================================================
-- 4. TRIGGERS
-- ============================================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS about_images_updated_at ON public.about_images;
CREATE TRIGGER about_images_updated_at
    BEFORE UPDATE ON public.about_images
    FOR EACH ROW EXECUTE FUNCTION public.update_about_images_updated_at();

DROP TRIGGER IF EXISTS update_addresses_updated_at ON public.addresses;
CREATE TRIGGER update_addresses_updated_at
    BEFORE UPDATE ON public.addresses
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS update_cart_items_updated_at ON public.cart_items;
CREATE TRIGGER update_cart_items_updated_at
    BEFORE UPDATE ON public.cart_items
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS update_categories_updated_at ON public.categories;
CREATE TRIGGER update_categories_updated_at
    BEFORE UPDATE ON public.categories
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS update_hero_banners_updated_at ON public.hero_banners;
CREATE TRIGGER update_hero_banners_updated_at
    BEFORE UPDATE ON public.hero_banners
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_set_order_number ON public.orders;
CREATE TRIGGER trigger_set_order_number
    BEFORE INSERT ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.set_order_number();

DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;
CREATE TRIGGER update_orders_updated_at
    BEFORE UPDATE ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS update_product_ratings_trigger ON public.product_reviews;
CREATE TRIGGER update_product_ratings_trigger
    AFTER INSERT OR DELETE OR UPDATE ON public.product_reviews
    FOR EACH ROW EXECUTE FUNCTION public.update_product_rating_stats();

DROP TRIGGER IF EXISTS update_product_variants_updated_at ON public.product_variants;
CREATE TRIGGER update_product_variants_updated_at
    BEFORE UPDATE ON public.product_variants
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS products_search_vector_trigger ON public.products;
CREATE TRIGGER products_search_vector_trigger
    BEFORE INSERT OR UPDATE ON public.products
    FOR EACH ROW EXECUTE FUNCTION public.update_product_search_vector();

DROP TRIGGER IF EXISTS update_products_updated_at ON public.products;
CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON public.products
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS update_helpfulness_count_trigger ON public.review_helpfulness;
CREATE TRIGGER update_helpfulness_count_trigger
    AFTER INSERT OR DELETE OR UPDATE ON public.review_helpfulness
    FOR EACH ROW EXECUTE FUNCTION public.update_review_helpfulness_count();

DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON public.user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================================
-- 5. ROW LEVEL SECURITY (PUBLIC TABLES)
-- ============================================================================

ALTER TABLE public.about_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_helpfulness ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist ENABLE ROW LEVEL SECURITY;

-- about_images
DROP POLICY IF EXISTS "Public Read Access" ON public.about_images;
CREATE POLICY "Public Read Access" ON public.about_images FOR SELECT USING (true);
DROP POLICY IF EXISTS "Service Role Full Access" ON public.about_images;
CREATE POLICY "Service Role Full Access" ON public.about_images FOR ALL USING (auth.role() = 'service_role'::text);

-- addresses
DROP POLICY IF EXISTS "Service Role Full Access" ON public.addresses;
CREATE POLICY "Service Role Full Access" ON public.addresses FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Users can manage own addresses" ON public.addresses;
CREATE POLICY "Users can manage own addresses" ON public.addresses FOR ALL USING (auth.uid() = user_id);

-- campaign_sections
DROP POLICY IF EXISTS "Public Read Access" ON public.campaign_sections;
CREATE POLICY "Public Read Access" ON public.campaign_sections FOR SELECT USING (is_active = true);
DROP POLICY IF EXISTS "Service Role Full Access" ON public.campaign_sections;
CREATE POLICY "Service Role Full Access" ON public.campaign_sections FOR ALL USING (auth.role() = 'service_role'::text);

-- cart_items
DROP POLICY IF EXISTS "Service Role Full Access" ON public.cart_items;
CREATE POLICY "Service Role Full Access" ON public.cart_items FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Users can manage own cart" ON public.cart_items;
CREATE POLICY "Users can manage own cart" ON public.cart_items FOR ALL USING ((auth.uid() = user_id) OR (session_id IS NOT NULL));

-- categories
DROP POLICY IF EXISTS "Public Read Access" ON public.categories;
CREATE POLICY "Public Read Access" ON public.categories FOR SELECT USING (is_active = true);
DROP POLICY IF EXISTS "Service Role Full Access" ON public.categories;
CREATE POLICY "Service Role Full Access" ON public.categories FOR ALL USING (auth.role() = 'service_role'::text);

-- hero_banners
DROP POLICY IF EXISTS "Public Read Access" ON public.hero_banners;
CREATE POLICY "Public Read Access" ON public.hero_banners FOR SELECT USING (is_active = true);
DROP POLICY IF EXISTS "Service Role Full Access" ON public.hero_banners;
CREATE POLICY "Service Role Full Access" ON public.hero_banners FOR ALL USING (auth.role() = 'service_role'::text);

-- newsletter_subscribers
DROP POLICY IF EXISTS "Public can subscribe" ON public.newsletter_subscribers;
CREATE POLICY "Public can subscribe" ON public.newsletter_subscribers FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Service Role Full Access" ON public.newsletter_subscribers;
CREATE POLICY "Service Role Full Access" ON public.newsletter_subscribers FOR ALL USING (auth.role() = 'service_role'::text);

-- order_items
DROP POLICY IF EXISTS "Service Role Full Access" ON public.order_items;
CREATE POLICY "Service Role Full Access" ON public.order_items FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Users can view own order items" ON public.order_items;
CREATE POLICY "Users can view own order items" ON public.order_items FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.orders
        WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
    )
);

-- orders
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;
CREATE POLICY "Anyone can create orders" ON public.orders FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Service Role Full Access" ON public.orders;
CREATE POLICY "Service Role Full Access" ON public.orders FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id);

-- product_images
DROP POLICY IF EXISTS "Public Read Access" ON public.product_images;
CREATE POLICY "Public Read Access" ON public.product_images FOR SELECT USING (true);
DROP POLICY IF EXISTS "Service Role Full Access" ON public.product_images;
CREATE POLICY "Service Role Full Access" ON public.product_images FOR ALL USING (auth.role() = 'service_role'::text);

-- product_reviews
DROP POLICY IF EXISTS "Public can see approved reviews" ON public.product_reviews;
CREATE POLICY "Public can see approved reviews" ON public.product_reviews FOR SELECT USING (is_approved = true);
DROP POLICY IF EXISTS "Service Role Full Access" ON public.product_reviews;
CREATE POLICY "Service Role Full Access" ON public.product_reviews FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Users can manage own reviews" ON public.product_reviews;
CREATE POLICY "Users can manage own reviews" ON public.product_reviews FOR ALL USING (auth.uid() = user_id);

-- product_variants
DROP POLICY IF EXISTS "Public Read Access" ON public.product_variants;
CREATE POLICY "Public Read Access" ON public.product_variants FOR SELECT USING (is_active = true);
DROP POLICY IF EXISTS "Service Role Full Access" ON public.product_variants;
CREATE POLICY "Service Role Full Access" ON public.product_variants FOR ALL USING (auth.role() = 'service_role'::text);

-- products
DROP POLICY IF EXISTS "Public Read Access" ON public.products;
CREATE POLICY "Public Read Access" ON public.products FOR SELECT USING (is_active = true);
DROP POLICY IF EXISTS "Service Role Full Access" ON public.products;
CREATE POLICY "Service Role Full Access" ON public.products FOR ALL USING (auth.role() = 'service_role'::text);

-- review_helpfulness
DROP POLICY IF EXISTS "Service Role Full Access" ON public.review_helpfulness;
CREATE POLICY "Service Role Full Access" ON public.review_helpfulness FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Anyone can read helpfulness" ON public.review_helpfulness;
CREATE POLICY "Anyone can read helpfulness" ON public.review_helpfulness FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can manage own votes" ON public.review_helpfulness;
CREATE POLICY "Users can manage own votes" ON public.review_helpfulness FOR ALL USING (auth.uid() = user_id);

-- search_history
DROP POLICY IF EXISTS "Service Role Full Access" ON public.search_history;
CREATE POLICY "Service Role Full Access" ON public.search_history FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Users can manage own search history" ON public.search_history;
CREATE POLICY "Users can manage own search history" ON public.search_history FOR ALL USING (auth.uid() = user_id);

-- user_profiles
DROP POLICY IF EXISTS "Service Role Full Access" ON public.user_profiles;
CREATE POLICY "Service Role Full Access" ON public.user_profiles FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Users can manage own profile" ON public.user_profiles;
CREATE POLICY "Users can manage own profile" ON public.user_profiles FOR ALL USING (auth.uid() = id);

-- wishlist
DROP POLICY IF EXISTS "Service Role Full Access" ON public.wishlist;
CREATE POLICY "Service Role Full Access" ON public.wishlist FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Users can manage own wishlist" ON public.wishlist;
CREATE POLICY "Users can manage own wishlist" ON public.wishlist FOR ALL USING (auth.uid() = user_id);

-- ============================================================================
-- 6. STORAGE BUCKETS & POLICIES
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
    ('about-images', 'about-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
    ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
    ('banner-videos', 'banner-videos', true, NULL, NULL),
    ('banners', 'banners', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/jpg']),
    ('blog-images', 'blog-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
    ('campaign-media', 'campaign-media', true, NULL, NULL),
    ('campaign-videos', 'campaign-videos', true, NULL, NULL),
    ('products', 'products', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/jpg'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Allow anonymous to list buckets" ON storage.buckets;
CREATE POLICY "Allow anonymous to list buckets" ON storage.buckets FOR SELECT USING (true);

-- Public read access for all media buckets
DROP POLICY IF EXISTS "Allow public read access on about-images" ON storage.objects;
CREATE POLICY "Allow public read access on about-images" ON storage.objects FOR SELECT USING (bucket_id = 'about-images');
DROP POLICY IF EXISTS "Public can view avatars" ON storage.objects;
CREATE POLICY "Public can view avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
DROP POLICY IF EXISTS "Public read access for banner-videos" ON storage.objects;
CREATE POLICY "Public read access for banner-videos" ON storage.objects FOR SELECT USING (bucket_id = 'banner-videos');
DROP POLICY IF EXISTS "Public read access for banners" ON storage.objects;
CREATE POLICY "Public read access for banners" ON storage.objects FOR SELECT USING (bucket_id = 'banners');
DROP POLICY IF EXISTS "Public can view blog images" ON storage.objects;
CREATE POLICY "Public can view blog images" ON storage.objects FOR SELECT USING (bucket_id = 'blog-images');
DROP POLICY IF EXISTS "Public read access for campaign-media" ON storage.objects;
CREATE POLICY "Public read access for campaign-media" ON storage.objects FOR SELECT USING (bucket_id = 'campaign-media');
DROP POLICY IF EXISTS "Public read access for campaign-videos" ON storage.objects;
CREATE POLICY "Public read access for campaign-videos" ON storage.objects FOR SELECT USING (bucket_id = 'campaign-videos');
DROP POLICY IF EXISTS "Public read access for products" ON storage.objects;
CREATE POLICY "Public read access for products" ON storage.objects FOR SELECT USING (bucket_id = 'products');

-- Admin write policies for store media
DROP POLICY IF EXISTS "Admins can upload banners" ON storage.objects;
CREATE POLICY "Admins can upload banners" ON storage.objects FOR INSERT TO authenticated WITH CHECK ((bucket_id = 'banners') AND public.is_admin());
DROP POLICY IF EXISTS "Admins can update banners" ON storage.objects;
CREATE POLICY "Admins can update banners" ON storage.objects FOR UPDATE TO authenticated USING ((bucket_id = 'banners') AND public.is_admin()) WITH CHECK ((bucket_id = 'banners') AND public.is_admin());
DROP POLICY IF EXISTS "Admins can delete banners" ON storage.objects;
CREATE POLICY "Admins can delete banners" ON storage.objects FOR DELETE TO authenticated USING ((bucket_id = 'banners') AND public.is_admin());

DROP POLICY IF EXISTS "Admins can upload banner videos" ON storage.objects;
CREATE POLICY "Admins can upload banner videos" ON storage.objects FOR INSERT WITH CHECK ((bucket_id = 'banner-videos') AND public.is_admin());
DROP POLICY IF EXISTS "Admins can update banner videos" ON storage.objects;
CREATE POLICY "Admins can update banner videos" ON storage.objects FOR UPDATE USING ((bucket_id = 'banner-videos') AND public.is_admin()) WITH CHECK ((bucket_id = 'banner-videos') AND public.is_admin());
DROP POLICY IF EXISTS "Admins can delete banner videos" ON storage.objects;
CREATE POLICY "Admins can delete banner videos" ON storage.objects FOR DELETE USING ((bucket_id = 'banner-videos') AND public.is_admin());

DROP POLICY IF EXISTS "Admins can upload products" ON storage.objects;
CREATE POLICY "Admins can upload products" ON storage.objects FOR INSERT TO authenticated WITH CHECK ((bucket_id = 'products') AND public.is_admin());
DROP POLICY IF EXISTS "Admins can update products" ON storage.objects;
CREATE POLICY "Admins can update products" ON storage.objects FOR UPDATE TO authenticated USING ((bucket_id = 'products') AND public.is_admin()) WITH CHECK ((bucket_id = 'products') AND public.is_admin());
DROP POLICY IF EXISTS "Admins can delete products" ON storage.objects;
CREATE POLICY "Admins can delete products" ON storage.objects FOR DELETE TO authenticated USING ((bucket_id = 'products') AND public.is_admin());

DROP POLICY IF EXISTS "Admins can upload campaign media" ON storage.objects;
CREATE POLICY "Admins can upload campaign media" ON storage.objects FOR INSERT WITH CHECK ((bucket_id = 'campaign-media') AND public.is_admin());
DROP POLICY IF EXISTS "Admins can update campaign media" ON storage.objects;
CREATE POLICY "Admins can update campaign media" ON storage.objects FOR UPDATE USING ((bucket_id = 'campaign-media') AND public.is_admin()) WITH CHECK ((bucket_id = 'campaign-media') AND public.is_admin());
DROP POLICY IF EXISTS "Admins can delete campaign media" ON storage.objects;
CREATE POLICY "Admins can delete campaign media" ON storage.objects FOR DELETE USING ((bucket_id = 'campaign-media') AND public.is_admin());

DROP POLICY IF EXISTS "Admins can upload campaign videos" ON storage.objects;
CREATE POLICY "Admins can upload campaign videos" ON storage.objects FOR INSERT WITH CHECK ((bucket_id = 'campaign-videos') AND public.is_admin());
DROP POLICY IF EXISTS "Admins can update campaign videos" ON storage.objects;
CREATE POLICY "Admins can update campaign videos" ON storage.objects FOR UPDATE USING ((bucket_id = 'campaign-videos') AND public.is_admin()) WITH CHECK ((bucket_id = 'campaign-videos') AND public.is_admin());
DROP POLICY IF EXISTS "Admins can delete campaign videos" ON storage.objects;
CREATE POLICY "Admins can delete campaign videos" ON storage.objects FOR DELETE USING ((bucket_id = 'campaign-videos') AND public.is_admin());

DROP POLICY IF EXISTS "Admins can upload blog images" ON storage.objects;
CREATE POLICY "Admins can upload blog images" ON storage.objects FOR INSERT TO authenticated WITH CHECK ((bucket_id = 'blog-images') AND public.is_admin());
DROP POLICY IF EXISTS "Admins can update blog images" ON storage.objects;
CREATE POLICY "Admins can update blog images" ON storage.objects FOR UPDATE TO authenticated USING ((bucket_id = 'blog-images') AND public.is_admin()) WITH CHECK ((bucket_id = 'blog-images') AND public.is_admin());
DROP POLICY IF EXISTS "Admins can delete blog images" ON storage.objects;
CREATE POLICY "Admins can delete blog images" ON storage.objects FOR DELETE TO authenticated USING ((bucket_id = 'blog-images') AND public.is_admin());

DROP POLICY IF EXISTS "Allow authenticated upload on about-images" ON storage.objects;
CREATE POLICY "Allow authenticated upload on about-images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'about-images');
DROP POLICY IF EXISTS "Allow authenticated update on about-images" ON storage.objects;
CREATE POLICY "Allow authenticated update on about-images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'about-images');
DROP POLICY IF EXISTS "Allow authenticated delete on about-images" ON storage.objects;
CREATE POLICY "Allow authenticated delete on about-images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'about-images');

-- Avatars (users manage own, admins manage all)
DROP POLICY IF EXISTS "Users can upload own avatar" ON storage.objects;
CREATE POLICY "Users can upload own avatar" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars');
DROP POLICY IF EXISTS "Users can update own avatar" ON storage.objects;
CREATE POLICY "Users can update own avatar" ON storage.objects FOR UPDATE TO authenticated USING ((bucket_id = 'avatars') AND (owner = auth.uid()));
DROP POLICY IF EXISTS "Users can delete own avatar" ON storage.objects;
CREATE POLICY "Users can delete own avatar" ON storage.objects FOR DELETE TO authenticated USING ((bucket_id = 'avatars') AND (owner = auth.uid()));
DROP POLICY IF EXISTS "Admins can manage avatars" ON storage.objects;
CREATE POLICY "Admins can manage avatars" ON storage.objects FOR ALL TO authenticated USING ((bucket_id = 'avatars') AND public.is_admin()) WITH CHECK ((bucket_id = 'avatars') AND public.is_admin());
