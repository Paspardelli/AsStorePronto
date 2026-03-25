-- ===================================================
-- CRIAÇÃO DE TABELAS PARA PEDIDOS E PERFIS DE USUÁRIO
-- ===================================================
-- INSTRUÇÃO DE USO:
-- 1. Acesse https://app.supabase.com/project/_/sql/new
-- 2. Cole TODO este código
-- 3. Clique em "Run"
-- 4. Espere a conclusão
-- ===================================================

-- PASSO 0: VALIDAR E CORRIGIR ESTRUTURA EXISTENTE
-- Desabilitar RLS temporariamente
ALTER TABLE IF EXISTS product_variants DISABLE ROW LEVEL SECURITY;

-- Garantir que product_variants tenha sempre stock como INTEGER
ALTER TABLE product_variants 
ADD COLUMN IF NOT EXISTS stock INTEGER DEFAULT 0;

-- PASSO 1: CRIAR TABELA user_profiles (se não existir)
-- Armazena informações completas do usuário
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE,
  phone TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PASSO 2: CRIAR TABELA user_addresses (endereços dos usuários)
CREATE TABLE IF NOT EXISTS user_addresses (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  street TEXT NOT NULL,
  number TEXT NOT NULL,
  complement TEXT,
  neighborhood TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  is_default BOOLEAN DEFAULT false,
  label TEXT DEFAULT 'Residencial', -- Residencial, Comercial, Outro
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PASSO 3: CRIAR TABELA orders (pedidos)
CREATE TABLE IF NOT EXISTS orders (
  id BIGSERIAL PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL DEFAULT 'ORD-' || TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD') || '-' || LPAD(CURRVAL('orders_id_seq')::text, 5, '0'),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total_amount DECIMAL(10, 2) NOT NULL,
  shipping_amount DECIMAL(10, 2) DEFAULT 0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  payment_method TEXT DEFAULT 'whatsapp', -- whatsapp, credit_card, pix, etc
  shipping_address_id BIGINT REFERENCES user_addresses(id),
  notes TEXT,
  whatsapp_sent_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PASSO 4: CRIAR TABELA order_items (itens do pedido)
CREATE TABLE IF NOT EXISTS order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  product_name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  color TEXT,
  size TEXT,
  total DECIMAL(10, 2) GENERATED ALWAYS AS (price * quantity) STORED,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PASSO 5: CRIAR TABELA stock_history (histórico de estoque)
-- Design flexível: apenas product_id é obrigatório, product_variant_id é opcional
-- Isso permite funcionar independentemente do tipo de chave de product_variants
CREATE TABLE IF NOT EXISTS stock_history (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id),
  product_variant_id BIGINT,
  quantity_before INTEGER,
  quantity_after INTEGER,
  change_reason TEXT DEFAULT 'order_placed',
  order_id BIGINT REFERENCES orders(id) ON DELETE CASCADE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by UUID REFERENCES auth.users(id)
);

-- PASSO 5B: TENTAR ADICIONAR FK PARA product_variant_id (com tratamento de erro)
-- Isso tentará conectar se product_variants.id for BIGINT
DO $$
BEGIN
  -- Verificar se a constraint já existe
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'stock_history_product_variant_id_fkey'
  ) THEN
    -- Tentar criar a constraint
    BEGIN
      ALTER TABLE stock_history 
      ADD CONSTRAINT stock_history_product_variant_id_fkey 
      FOREIGN KEY (product_variant_id) REFERENCES product_variants(id) ON DELETE SET NULL;
    EXCEPTION 
      WHEN others THEN
        -- Se falhar por incompatibilidade de tipo, apenas registra
        RAISE WARNING 'Não foi possível criar FK para product_variants. Continuando sem constraint.';
    END;
  END IF;
END $$;

-- PASSO 6: CORRIGIR product_images se necessário (produto de migração anterior)
-- Verificar e corrigir product_id column type se for BIGINT
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables WHERE table_name = 'product_images'
  ) THEN
    -- Se product_id é BIGINT, converter para UUID
    IF EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'product_images' AND column_name = 'product_id' 
      AND data_type = 'bigint'
    ) THEN
      ALTER TABLE product_images DROP CONSTRAINT IF EXISTS product_images_product_id_fkey;
      ALTER TABLE product_images ALTER COLUMN product_id SET DATA TYPE UUID USING product_id::text::uuid;
      ALTER TABLE product_images 
      ADD CONSTRAINT product_images_product_id_fkey 
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;
    END IF;
  END IF;
END $$;

-- PASSO 7: ADICIONAR COLUNA DE ESTOQUE À PRODUCT_VARIANTS
ALTER TABLE product_variants 
ADD COLUMN IF NOT EXISTS low_stock_alert INTEGER DEFAULT 10;

-- PASSO 8: CRIAR ÍNDICES PARA PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_user_addresses_user_id ON user_addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_stock_history_product_variant_id ON stock_history(product_variant_id);
CREATE INDEX IF NOT EXISTS idx_stock_history_created_at ON stock_history(created_at DESC);

-- PASSO 9: DESABILITAR RLS temporariamente para setup
ALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_addresses DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE stock_history DISABLE ROW LEVEL SECURITY;

-- PASSO 10: CONCEDER PERMISSÕES
GRANT USAGE ON SCHEMA public TO "anon", "authenticated", "service_role";

-- Permissões para user_profiles
GRANT SELECT ON user_profiles TO "authenticated", "service_role";
GRANT INSERT, UPDATE ON user_profiles TO "authenticated", "service_role";

-- Permissões para user_addresses
GRANT SELECT, INSERT, UPDATE, DELETE ON user_addresses TO "authenticated", "service_role";

-- Permissões para orders
GRANT SELECT, INSERT, UPDATE ON orders TO "authenticated", "service_role";

-- Permissões para order_items
GRANT SELECT, INSERT ON order_items TO "authenticated", "service_role";

-- Permissões para stock_history
GRANT SELECT, INSERT ON stock_history TO "authenticated", "service_role";

-- PASSO 11: REABILITAR RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_history ENABLE ROW LEVEL SECURITY;

-- PASSO 12: REMOVER POLÍTICAS ANTIGAS (se existirem)
DROP POLICY IF EXISTS "user_profiles_select_own" ON user_profiles;
DROP POLICY IF EXISTS "user_profiles_update_own" ON user_profiles;
DROP POLICY IF EXISTS "user_addresses_select_own" ON user_addresses;
DROP POLICY IF EXISTS "user_addresses_insert_own" ON user_addresses;
DROP POLICY IF EXISTS "user_addresses_update_own" ON user_addresses;
DROP POLICY IF EXISTS "user_addresses_delete_own" ON user_addresses;
DROP POLICY IF EXISTS "orders_select_own" ON orders;
DROP POLICY IF EXISTS "orders_insert_own" ON orders;
DROP POLICY IF EXISTS "orders_update_own" ON orders;
DROP POLICY IF EXISTS "order_items_select_own" ON order_items;
DROP POLICY IF EXISTS "stock_history_insert_admin" ON stock_history;
DROP POLICY IF EXISTS "stock_history_select_admin" ON stock_history;

-- PASSO 13: CRIAR POLÍTICAS RLS PARA USER_PROFILES
CREATE POLICY "user_profiles_select_own" ON user_profiles
  FOR SELECT
  USING (
    auth.uid() = id OR
    (SELECT role FROM user_profiles WHERE id = auth.uid()) = 'admin'
  );

CREATE POLICY "user_profiles_update_own" ON user_profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "user_profiles_insert_own" ON user_profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- PASSO 14: CRIAR POLÍTICAS RLS PARA USER_ADDRESSES
CREATE POLICY "user_addresses_select_own" ON user_addresses
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "user_addresses_insert_own" ON user_addresses
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_addresses_update_own" ON user_addresses
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_addresses_delete_own" ON user_addresses
  FOR DELETE
  USING (auth.uid() = user_id);

-- PASSO 15: CRIAR POLÍTICAS RLS PARA ORDERS
CREATE POLICY "orders_select_own" ON orders
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "orders_insert_own" ON orders
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "orders_update_own" ON orders
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- PASSO 16: CRIAR POLÍTICAS RLS PARA ORDER_ITEMS
CREATE POLICY "order_items_select_own" ON order_items
  FOR SELECT
  USING (
    order_id IN (
      SELECT id FROM orders WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "order_items_insert_own" ON order_items
  FOR INSERT
  WITH CHECK (
    order_id IN (
      SELECT id FROM orders WHERE user_id = auth.uid()
    )
  );

-- PASSO 17: CRIAR POLÍTICAS RLS PARA STOCK_HISTORY
CREATE POLICY "stock_history_select_admin" ON stock_history
  FOR SELECT
  USING (
    (SELECT role FROM user_profiles WHERE id = auth.uid()) = 'admin'
  );

CREATE POLICY "stock_history_insert_service" ON stock_history
  FOR INSERT
  WITH CHECK (true);

-- PASSO 18: CRIAR FUNÇÃO PARA ATUALIZAR UPDATED_AT
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- PASSO 19: CRIAR TRIGGERS PARA UPDATED_AT
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_addresses_updated_at ON user_addresses;
CREATE TRIGGER update_user_addresses_updated_at BEFORE UPDATE ON user_addresses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- PASSO 20: CRIAR FUNÇÃO PARA GERENCIAR ESTOQUE
CREATE OR REPLACE FUNCTION update_stock_on_order(
  p_order_id BIGINT,
  p_reason TEXT DEFAULT 'order_placed'
)
RETURNS VOID AS $$
DECLARE
  v_item RECORD;
  v_new_stock INTEGER;
  v_product_id UUID;
  v_variant_id BIGINT;
BEGIN
  -- Processar cada item do pedido
  FOR v_item IN 
    SELECT oi.id, oi.quantity, oi.product_id, pv.id as variant_id, pv.stock
    FROM order_items oi
    LEFT JOIN product_variants pv ON oi.product_id = pv.product_id
    WHERE oi.order_id = p_order_id
  LOOP
    v_product_id := v_item.product_id;
    v_variant_id := v_item.variant_id;
    
    -- Atualizar estoque se houver variante
    IF v_variant_id IS NOT NULL THEN
      UPDATE product_variants 
      SET stock = stock - v_item.quantity
      WHERE id = v_variant_id;
      
      -- Registrar no histórico
      v_new_stock := (SELECT stock FROM product_variants WHERE id = v_variant_id);
      
      INSERT INTO stock_history (
        product_id,
        product_variant_id,
        quantity_before,
        quantity_after,
        change_reason,
        order_id,
        created_by
      ) VALUES (
        v_product_id,
        v_variant_id,
        v_item.stock,
        v_new_stock,
        p_reason,
        p_order_id,
        auth.uid()
      );
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- ===================================================
-- FIM DA MIGRAÇÃO
-- ===================================================
-- Se isto executou com sucesso, você verá:
-- ✓ Query executed successfully
-- ===================================================
