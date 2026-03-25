-- ===========================================
-- MIGRAÇÃO: Corrigir permissões de produtos
-- Execute este script no Supabase SQL Editor
-- ===========================================

-- 1. Remover políticas antigas se existirem
DROP POLICY IF EXISTS "Allow public read products" ON products;
DROP POLICY IF EXISTS "Allow public read variants" ON product_variants;
DROP POLICY IF EXISTS "Allow public read images" ON product_images;

-- 2. Desabilitar RLS na tabela products
ALTER TABLE products DISABLE ROW LEVEL SECURITY;

-- 3. Desabilitar RLS na tabela product_variants (se existir)
DO $$ 
BEGIN
  ALTER TABLE product_variants DISABLE ROW LEVEL SECURITY;
EXCEPTION WHEN undefined_table THEN
  NULL;
END $$;

-- 4. Desabilitar RLS na tabela product_images (se existir)
DO $$ 
BEGIN
  ALTER TABLE product_images DISABLE ROW LEVEL SECURITY;
EXCEPTION WHEN undefined_table THEN
  NULL;
END $$;

-- 5. Criar políticas básicas (agora sem conflito)
CREATE POLICY "Allow public read products" ON products
  FOR SELECT
  USING (true);

-- 6. Se product_variants existe, criar política
DO $$ 
BEGIN
  CREATE POLICY "Allow public read variants" ON product_variants
    FOR SELECT
    USING (true);
EXCEPTION WHEN undefined_table THEN
  NULL;
END $$;

-- 7. Se product_images existe, criar política
DO $$ 
BEGIN
  CREATE POLICY "Allow public read images" ON product_images
    FOR SELECT
    USING (true);
EXCEPTION WHEN undefined_table THEN
  NULL;
END $$;

-- 8. Verificar dados da tabela products
-- Descomentar e executar separadamente se precisar:
-- SELECT COUNT(*) as total_products FROM products;
-- SELECT id, name, price, image_url, category FROM products LIMIT 5;

