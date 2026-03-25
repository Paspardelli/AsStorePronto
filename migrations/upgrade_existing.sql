-- ===========================================
-- MIGRAÇÃO PARA BANCO EXISTENTE - AsStore
-- Execute este script APENAS se você já tem produtos no Supabase
-- ===========================================

-- 1. Verificar se já existe a tabela products
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'products' AND table_schema = 'public') THEN
    RAISE EXCEPTION 'Tabela products não encontrada. Use complete_setup.sql para criar tudo do zero.';
  END IF;
END $$;

-- 2. Criar tabela de variantes apenas se não existir
CREATE TABLE IF NOT EXISTS product_variants (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  size TEXT NOT NULL,
  color TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Criar tabela de imagens apenas se não existir
CREATE TABLE IF NOT EXISTS product_images (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID NOT NULL,
  image_url TEXT NOT NULL,
  alt_text TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Adicionar foreign key constraint para product_images apenas se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'product_images_product_id_fkey'
  ) THEN
    ALTER TABLE product_images
    ADD CONSTRAINT product_images_product_id_fkey
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;
  END IF;
END $$;

-- 5. Adicionar índices apenas se não existirem
CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_order ON product_images(product_id, display_order);

-- 6. Adicionar função de update apenas se não existir
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 7. Adicionar trigger apenas se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.triggers
    WHERE trigger_name = 'update_products_updated_at'
  ) THEN
    CREATE TRIGGER update_products_updated_at
      BEFORE UPDATE ON products
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- 8. Habilitar RLS apenas se não estiver habilitado
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- 9. Criar políticas apenas se não existirem
DROP POLICY IF EXISTS "Allow anonymous read products" ON products;
CREATE POLICY "Allow anonymous read products" ON products
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow anonymous read variants" ON product_variants;
CREATE POLICY "Allow anonymous read variants" ON product_variants
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow anonymous read product_images" ON product_images;
CREATE POLICY "Allow anonymous read product_images" ON product_images
  FOR SELECT USING (true);

-- 10. Verificar resultado da migração
SELECT
  'Products: ' || (SELECT COUNT(*) FROM products) as products_count,
  'Variants: ' || (SELECT COUNT(*) FROM product_variants) as variants_count,
  'Images: ' || (SELECT COUNT(*) FROM product_images) as images_count,
  'Migration completed successfully!' as status;