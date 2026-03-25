-- ===================================================
-- CORREÇÃO COMPLETA DE PERMISSÕES DO BANCO DE DADOS
-- ===================================================
-- INSTRUÇÃO DE USO:
-- 1. Acesse https://app.supabase.com/project/_/sql/new
-- 2. Cole TODO este código
-- 3. Clique em "Run"
-- 4. Espere a conclusão
-- ===================================================

-- PASSO 1: DESABILITAR RLS temporariamente para setup
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants DISABLE ROW LEVEL SECURITY;
ALTER TABLE product_images DISABLE ROW LEVEL SECURITY;

-- PASSO 2: GARANTIR TODAS AS TABELAS EXISTEM
-- Criar tabela products se não existir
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

-- Criar tabela product_variants se não existir
CREATE TABLE IF NOT EXISTS product_variants (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size TEXT NOT NULL,
  color TEXT NOT NULL,
  stock INTEGER DEFAULT 0,
  price DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela product_images se não existir
CREATE TABLE IF NOT EXISTS product_images (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PASSO 3: CONCEDER PERMISSÕES BÁSICAS
GRANT USAGE ON SCHEMA public TO "anon", "authenticated", "service_role";
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO "service_role";
GRANT SELECT ON products TO "anon", "authenticated";
GRANT SELECT ON product_variants TO "anon", "authenticated";
GRANT SELECT ON product_images TO "anon", "authenticated";

-- PASSO 4: REABILITAR RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- PASSO 5: REMOVER POLÍTICAS ANTIGAS
DROP POLICY IF EXISTS "products_public_read" ON products;
DROP POLICY IF EXISTS "products_authenticated" ON products;
DROP POLICY IF EXISTS "products_update" ON products;
DROP POLICY IF EXISTS "products_delete" ON products;
DROP POLICY IF EXISTS "variants_public_read" ON product_variants;
DROP POLICY IF EXISTS "images_public_read" ON product_images;

-- PASSO 6: CRIAR NOVAS POLÍTICAS PARA PRODUCTS
CREATE POLICY "products_select_all" ON products
  FOR SELECT
  USING (true);

CREATE POLICY "products_insert_authenticated" ON products
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "products_update_authenticated" ON products
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "products_delete_authenticated" ON products
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- PASSO 7: CRIAR POLÍTICAS PARA PRODUCT_VARIANTS
CREATE POLICY "variants_select_all" ON product_variants
  FOR SELECT
  USING (true);

CREATE POLICY "variants_insert_authenticated" ON product_variants
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "variants_update_authenticated" ON product_variants
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "variants_delete_authenticated" ON product_variants
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- PASSO 8: CRIAR POLÍTICAS PARA PRODUCT_IMAGES
CREATE POLICY "images_select_all" ON product_images
  FOR SELECT
  USING (true);

CREATE POLICY "images_insert_authenticated" ON product_images
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "images_update_authenticated" ON product_images
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "images_delete_authenticated" ON product_images
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- PASSO 9: ADICIONAR DADOS DE TESTE (SE NÃO EXISTIREM)
-- Apenas inserir se a tabela estiver vazia
INSERT INTO products (id, name, price, category, image_url, description)
SELECT 
  '550e8400-e29b-41d4-a716-446655440001'::uuid, 'Camiseta Básica', 49.99, 'Camisetas', '/images/products/camiseta.jpg', 'Camiseta de qualidade'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Camiseta Básica')
LIMIT 1;

INSERT INTO products (id, name, price, category, image_url, description)
SELECT 
  '550e8400-e29b-41d4-a716-446655440002'::uuid, 'Calça Jeans', 99.99, 'Calças', '/images/products/jeans.jpg', 'Calça jeans tradicional'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Calça Jeans')
LIMIT 1;

INSERT INTO products (id, name, price, category, image_url, description)
SELECT 
  '550e8400-e29b-41d4-a716-446655440003'::uuid, 'Jaqueta Denim', 149.99, 'Jaquetas', '/images/products/jaqueta.jpg', 'Jaqueta de denim premium'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Jaqueta Denim')
LIMIT 1;

-- PASSO 10: VERIFICAR RESULTADO
SELECT 
  'products' as table_name,
  COUNT(*) as total_records,
  (SELECT COUNT(*) FROM pg_policies WHERE schemaname='public' AND tablename='products') as policies_count
FROM products
UNION ALL
SELECT 
  'product_variants',
  COUNT(*),
  (SELECT COUNT(*) FROM pg_policies WHERE schemaname='public' AND tablename='product_variants')
FROM product_variants
UNION ALL
SELECT 
  'product_images',
  COUNT(*),
  (SELECT COUNT(*) FROM pg_policies WHERE schemaname='public' AND tablename='product_images')
FROM product_images;

-- PASSO 11: CONFIRMAR RLS STATUS
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE tablename IN ('products', 'product_variants', 'product_images');

-- ===================================================
-- CONCLUSÃO: Script de correção foi executado com sucesso!
-- Teste agora acessando: http://localhost:3000/api/diagnostics
-- ===================================================
