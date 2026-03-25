-- ===================================================
-- SETUP COMPLETO DO BANCO DE DADOS - AsStore
-- Script simplificado e robusto
-- ===================================================

-- 1. CRIAR TABELAS (se não existirem)
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  image_url TEXT,
  category TEXT DEFAULT 'Mais vendidos',
  description TEXT,
  is_promotion BOOLEAN DEFAULT false,
  original_price DECIMAL(10, 2),
  sales_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_variants (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size TEXT NOT NULL,
  color TEXT NOT NULL,
  stock INTEGER DEFAULT 0,
  price DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_images (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_favorites (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, product_id)
);

-- 2. CRIAR ÍNDICES
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_user_favorites_user_id ON user_favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_user_favorites_product_id ON user_favorites(product_id);

-- 3. HABILITAR RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;

-- 4. REMOVER POLÍTICAS ANTIGAS (se existirem)
DROP POLICY IF EXISTS "products_select_all" ON products;
DROP POLICY IF EXISTS "products_insert_authenticated" ON products;
DROP POLICY IF EXISTS "products_update_authenticated" ON products;
DROP POLICY IF EXISTS "products_delete_authenticated" ON products;

DROP POLICY IF EXISTS "variants_select_all" ON product_variants;
DROP POLICY IF EXISTS "variants_insert_authenticated" ON product_variants;
DROP POLICY IF EXISTS "variants_update_authenticated" ON product_variants;
DROP POLICY IF EXISTS "variants_delete_authenticated" ON product_variants;

DROP POLICY IF EXISTS "images_select_all" ON product_images;
DROP POLICY IF EXISTS "images_insert_authenticated" ON product_images;
DROP POLICY IF EXISTS "images_update_authenticated" ON product_images;
DROP POLICY IF EXISTS "images_delete_authenticated" ON product_images;

DROP POLICY IF EXISTS "Users can view their own favorites" ON user_favorites;
DROP POLICY IF EXISTS "Users can insert their own favorites" ON user_favorites;
DROP POLICY IF EXISTS "Users can delete their own favorites" ON user_favorites;

-- 5. CRIAR POLÍTICAS NOVAS
CREATE POLICY "products_select_all" ON products FOR SELECT USING (true);
CREATE POLICY "products_insert_authenticated" ON products FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "products_update_authenticated" ON products FOR UPDATE USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "products_delete_authenticated" ON products FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "variants_select_all" ON product_variants FOR SELECT USING (true);
CREATE POLICY "variants_insert_authenticated" ON product_variants FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "variants_update_authenticated" ON product_variants FOR UPDATE USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "variants_delete_authenticated" ON product_variants FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "images_select_all" ON product_images FOR SELECT USING (true);
CREATE POLICY "images_insert_authenticated" ON product_images FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "images_update_authenticated" ON product_images FOR UPDATE USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "images_delete_authenticated" ON product_images FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Users can view their own favorites" ON user_favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own favorites" ON user_favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own favorites" ON user_favorites FOR DELETE USING (auth.uid() = user_id);

-- 6. INSERIR DADOS DE TESTE (se não existirem)
INSERT INTO products (id, name, price, category, image_url, description)
SELECT '550e8400-e29b-41d4-a716-446655440001'::uuid, 'Camiseta Básica', 49.99, 'Camisetas', '/images/products/camiseta.jpg', 'Camiseta de qualidade'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Camiseta Básica');

INSERT INTO products (id, name, price, category, image_url, description)
SELECT '550e8400-e29b-41d4-a716-446655440002'::uuid, 'Calça Jeans', 99.99, 'Calças', '/images/products/jeans.jpg', 'Calça jeans tradicional'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Calça Jeans');

INSERT INTO products (id, name, price, category, image_url, description)
SELECT '550e8400-e29b-41d4-a716-446655440003'::uuid, 'Jaqueta Denim', 149.99, 'Jaquetas', '/images/products/jaqueta.jpg', 'Jaqueta de denim premium'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Jaqueta Denim');

-- 7. VERIFICAÇÃO FINAL
SELECT
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE tablename IN ('products', 'product_variants', 'product_images', 'user_favorites')
ORDER BY tablename;

-- ===================================================
-- SETUP CONCLUÍDO COM SUCESSO!
-- Teste em: http://localhost:3000/api/diagnostics
-- ===================================================
