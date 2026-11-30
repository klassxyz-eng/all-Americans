-- ============================================================================
-- MULTI-BRANCH, GRANULAR STAFF PERMISSIONS, INVENTORY & AUDIT LOG MIGRATION
-- ============================================================================

-- 1. BRANCHES TABLE
CREATE TABLE IF NOT EXISTS public.branches (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    name text NOT NULL,
    code text NOT NULL,
    address text,
    city text DEFAULT 'Freetown'::text,
    district text DEFAULT 'Western Area Urban'::text,
    phone text,
    is_default boolean NOT NULL DEFAULT false,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT branches_pkey PRIMARY KEY (id),
    CONSTRAINT branches_code_key UNIQUE (code)
);

-- Seed initial default branch if none exists
INSERT INTO public.branches (name, code, city, district, is_default, is_active)
SELECT 'Main Store (Freetown)', 'MAIN-01', 'Freetown', 'Western Area Urban', true, true
WHERE NOT EXISTS (SELECT 1 FROM public.branches);

-- 2. EXPAND USER_PROFILES WITH STAFF ROLES, BRANCH ASSIGNMENT & GRANULAR PERMISSIONS
ALTER TABLE public.user_profiles
    DROP CONSTRAINT IF EXISTS user_profiles_role_check;

ALTER TABLE public.user_profiles
    ADD CONSTRAINT user_profiles_role_check
    CHECK (role = ANY (ARRAY['user'::text, 'admin'::text, 'store_keeper'::text, 'sales'::text]));

ALTER TABLE public.user_profiles
    ADD COLUMN IF NOT EXISTS branch_id uuid REFERENCES public.branches(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS permissions jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON public.user_profiles (role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_branch ON public.user_profiles (branch_id);

-- 3. TIE PRODUCTS, ORDERS & ORDER_ITEMS TO BRANCHES
ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS branch_id uuid REFERENCES public.branches(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_products_branch ON public.products (branch_id);

ALTER TABLE public.orders
    ADD COLUMN IF NOT EXISTS branch_id uuid REFERENCES public.branches(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS order_source text NOT NULL DEFAULT 'online'::text,
    ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE public.orders
    DROP CONSTRAINT IF EXISTS orders_order_source_check;

ALTER TABLE public.orders
    ADD CONSTRAINT orders_order_source_check
    CHECK (order_source = ANY (ARRAY['online'::text, 'in_store'::text]));

CREATE INDEX IF NOT EXISTS idx_orders_branch ON public.orders (branch_id);
CREATE INDEX IF NOT EXISTS idx_orders_source ON public.orders (order_source);

ALTER TABLE public.order_items
    ADD COLUMN IF NOT EXISTS branch_id uuid REFERENCES public.branches(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_order_items_branch ON public.order_items (branch_id);

-- 4. BRANCH INVENTORY TABLE (exact remaining stock per variant per branch)
CREATE TABLE IF NOT EXISTS public.branch_inventory (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    branch_id uuid NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    variant_id uuid NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
    quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    low_stock_threshold integer NOT NULL DEFAULT 5,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT branch_inventory_pkey PRIMARY KEY (id),
    CONSTRAINT branch_inventory_branch_variant_key UNIQUE (branch_id, variant_id)
);

CREATE INDEX IF NOT EXISTS idx_branch_inventory_branch ON public.branch_inventory (branch_id);
CREATE INDEX IF NOT EXISTS idx_branch_inventory_product ON public.branch_inventory (product_id);
CREATE INDEX IF NOT EXISTS idx_branch_inventory_variant ON public.branch_inventory (variant_id);

-- 5. INVENTORY MOVEMENTS LEDGER (IN / OUT / SALE / TRANSFER / ADJUSTMENT / RETURN)
CREATE TABLE IF NOT EXISTS public.inventory_movements (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    branch_id uuid NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
    movement_type text NOT NULL CHECK (
        movement_type = ANY (
            ARRAY[
                'stock_in'::text,
                'stock_out'::text,
                'sale'::text,
                'transfer_out'::text,
                'transfer_in'::text,
                'return'::text,
                'adjustment'::text
            ]
        )
    ),
    quantity_change integer NOT NULL,
    quantity_before integer NOT NULL DEFAULT 0,
    quantity_after integer NOT NULL DEFAULT 0,
    related_branch_id uuid REFERENCES public.branches(id) ON DELETE SET NULL,
    order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
    note text,
    created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT inventory_movements_pkey PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_inventory_movements_branch ON public.inventory_movements (branch_id);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_product ON public.inventory_movements (product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_created ON public.inventory_movements (created_at DESC);

-- 6. AUDIT LOGS TABLE (tracks all admin/staff actions & permission changes)
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    actor_email text,
    actor_role text,
    branch_id uuid REFERENCES public.branches(id) ON DELETE SET NULL,
    action text NOT NULL,
    entity_type text NOT NULL,
    entity_id text,
    summary text NOT NULL,
    details jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT audit_logs_pkey PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs (actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_branch ON public.audit_logs (branch_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs (action);

-- 7. HELPER FUNCTIONS & TRIGGERS
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_profiles
        WHERE id = auth.uid()
          AND is_active = true
          AND role IN ('admin', 'store_keeper', 'sales')
    );
$$;

-- Sync product_variants.stock_quantity automatically from branch_inventory sum
CREATE OR REPLACE FUNCTION public.sync_variant_stock_from_branches()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_variant_id uuid;
    v_total integer;
BEGIN
    v_variant_id := COALESCE(NEW.variant_id, OLD.variant_id);
    SELECT COALESCE(SUM(quantity), 0) INTO v_total
    FROM public.branch_inventory
    WHERE variant_id = v_variant_id;

    UPDATE public.product_variants
    SET stock_quantity = v_total,
        updated_at = NOW()
    WHERE id = v_variant_id;

    RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trigger_sync_variant_stock ON public.branch_inventory;
CREATE TRIGGER trigger_sync_variant_stock
    AFTER INSERT OR UPDATE OR DELETE ON public.branch_inventory
    FOR EACH ROW EXECUTE FUNCTION public.sync_variant_stock_from_branches();

DROP TRIGGER IF EXISTS update_branches_updated_at ON public.branches;
CREATE TRIGGER update_branches_updated_at
    BEFORE UPDATE ON public.branches
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS update_branch_inventory_updated_at ON public.branch_inventory;
CREATE TRIGGER update_branch_inventory_updated_at
    BEFORE UPDATE ON public.branch_inventory
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Update decrement_order_inventory so online orders deduct from each item's branch and log movements
CREATE OR REPLACE FUNCTION public.decrement_order_inventory(p_order_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_deducted_at TIMESTAMPTZ;
    v_order_branch_id uuid;
    v_default_branch_id uuid;
    v_target_branch_id uuid;
    v_before integer;
    v_after integer;
    item RECORD;
BEGIN
    SELECT inventory_deducted_at, branch_id INTO v_deducted_at, v_order_branch_id
    FROM public.orders
    WHERE id = p_order_id
    FOR UPDATE;

    IF NOT FOUND OR v_deducted_at IS NOT NULL THEN
        RETURN FALSE;
    END IF;

    SELECT id INTO v_default_branch_id
    FROM public.branches
    WHERE is_active = true
    ORDER BY is_default DESC, created_at ASC
    LIMIT 1;

    FOR item IN
        SELECT oi.product_id, oi.variant_id, oi.quantity, oi.branch_id AS item_branch_id, p.branch_id AS product_branch_id
        FROM public.order_items oi
        LEFT JOIN public.products p ON p.id = oi.product_id
        WHERE oi.order_id = p_order_id AND oi.variant_id IS NOT NULL
    LOOP
        v_target_branch_id := COALESCE(item.item_branch_id, item.product_branch_id, v_order_branch_id, v_default_branch_id);

        IF v_target_branch_id IS NOT NULL AND EXISTS (
            SELECT 1 FROM public.branch_inventory
            WHERE branch_id = v_target_branch_id AND variant_id = item.variant_id
        ) THEN
            SELECT quantity INTO v_before
            FROM public.branch_inventory
            WHERE branch_id = v_target_branch_id AND variant_id = item.variant_id
            FOR UPDATE;

            v_after := GREATEST(0, COALESCE(v_before, 0) - item.quantity);

            UPDATE public.branch_inventory
            SET quantity = v_after, updated_at = NOW()
            WHERE branch_id = v_target_branch_id AND variant_id = item.variant_id;

            INSERT INTO public.inventory_movements (
                branch_id, product_id, variant_id, movement_type,
                quantity_change, quantity_before, quantity_after,
                order_id, note
            ) VALUES (
                v_target_branch_id, item.product_id, item.variant_id, 'sale',
                -item.quantity, COALESCE(v_before, 0), v_after,
                p_order_id, 'Online order deduction'
            );
        ELSE
            UPDATE public.product_variants
            SET stock_quantity = GREATEST(0, COALESCE(stock_quantity, 0) - item.quantity),
                updated_at = NOW()
            WHERE id = item.variant_id;
        END IF;
    END LOOP;

    UPDATE public.orders
    SET inventory_deducted_at = NOW(),
        updated_at = NOW()
    WHERE id = p_order_id;

    RETURN TRUE;
END;
$$;

-- 8. ROW LEVEL SECURITY
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branch_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service Role Full Access" ON public.branches;
CREATE POLICY "Service Role Full Access" ON public.branches FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Staff can read branches" ON public.branches;
CREATE POLICY "Staff can read branches" ON public.branches FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Service Role Full Access" ON public.branch_inventory;
CREATE POLICY "Service Role Full Access" ON public.branch_inventory FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Staff can read branch inventory" ON public.branch_inventory;
CREATE POLICY "Staff can read branch inventory" ON public.branch_inventory FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Service Role Full Access" ON public.inventory_movements;
CREATE POLICY "Service Role Full Access" ON public.inventory_movements FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Staff can read inventory movements" ON public.inventory_movements;
CREATE POLICY "Staff can read inventory movements" ON public.inventory_movements FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Service Role Full Access" ON public.audit_logs;
CREATE POLICY "Service Role Full Access" ON public.audit_logs FOR ALL USING (auth.role() = 'service_role'::text);
DROP POLICY IF EXISTS "Admins can read audit logs" ON public.audit_logs;
CREATE POLICY "Admins can read audit logs" ON public.audit_logs FOR SELECT USING (public.is_admin());
