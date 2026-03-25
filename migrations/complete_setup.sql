-- ===========================================
-- SCRIPT COMPLETO DE INICIALIZAÇÃO - AsStore
-- Execute este script no Supabase SQL Editor
-- ===========================================

-- 1. Tabela de produtos
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  category TEXT,
  image_url TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Tabela de variantes de produtos
CREATE TABLE IF NOT EXISTS product_variants (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  size TEXT NOT NULL,
  color TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Tabela de imagens de produtos
CREATE TABLE IF NOT EXISTS product_images (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID NOT NULL,
  image_url TEXT NOT NULL,
  alt_text TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adicionar foreign key constraint para product_images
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

-- 4. Índices para performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_order ON product_images(product_id, display_order);

-- 5. Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para products
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 6. Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- Políticas para usuários anônimos (leitura)
CREATE POLICY "Allow anonymous read products" ON products
  FOR SELECT USING (true);

CREATE POLICY "Allow anonymous read variants" ON product_variants
  FOR SELECT USING (true);

CREATE POLICY "Allow anonymous read product_images" ON product_images
  FOR SELECT USING (true);

-- 7. Inserir dados de exemplo (APENAS SE NÃO EXISTIREM PRODUTOS)
-- NÃO DELETAR DADOS EXISTENTES!
INSERT INTO products (name, price, category, image_url, description) 
SELECT 'Camiseta Básica', 29.90, 'Roupas', '/images/camiseta.jpg', 'Camiseta confortável de algodão'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Camiseta Básica');

INSERT INTO products (name, price, category, image_url, description)
SELECT 'Calça Jeans', 89.90, 'Roupas', '/images/calca.jpg', 'Calça jeans clássica'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Calça Jeans');

INSERT INTO products (name, price, category, image_url, description)
SELECT 'Tênis Esportivo', 149.90, 'Calçados', '/images/tenis.jpg', 'Tênis para atividades físicas'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Tênis Esportivo');

-- 8. Inserir variantes (APENAS SE NÃO EXISTIREM)
INSERT INTO product_variants (product_id, size, color, stock)
SELECT p.id, 'M', 'Branco', 10
FROM products p
WHERE p.name = 'Camiseta Básica'
AND NOT EXISTS (
  SELECT 1 FROM product_variants pv 
  WHERE pv.product_id = p.id AND pv.size = 'M' AND pv.color = 'Branco'
);

INSERT INTO product_variants (product_id, size, color, stock)
SELECT p.id, 'L', 'Preto', 5
FROM products p
WHERE p.name = 'Camiseta Básica'
AND NOT EXISTS (
  SELECT 1 FROM product_variants pv 
  WHERE pv.product_id = p.id AND pv.size = 'L' AND pv.color = 'Preto'
);

INSERT INTO product_variants (product_id, size, color, stock)
SELECT p.id, '42', 'Azul', 8
FROM products p
WHERE p.name = 'Calça Jeans'
AND NOT EXISTS (
  SELECT 1 FROM product_variants pv 
  WHERE pv.product_id = p.id AND pv.size = '42' AND pv.color = 'Azul'
);

INSERT INTO product_variants (product_id, size, color, stock)
SELECT p.id, '40', 'Preto', 12
FROM products p
WHERE p.name = 'Tênis Esportivo'
AND NOT EXISTS (
  SELECT 1 FROM product_variants pv 
  WHERE pv.product_id = p.id AND pv.size = '40' AND pv.color = 'Preto'
);

-- 9. Inserir imagens adicionais (APENAS SE NÃO EXISTIREM)
INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT p.id, '/images/camiseta-1.jpg', 'Camiseta Básica - Vista frontal', 1
FROM products p
WHERE p.name = 'Camiseta Básica'
AND NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id AND pi.image_url = '/images/camiseta-1.jpg');

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT p.id, '/images/camiseta-2.jpg', 'Camiseta Básica - Vista traseira', 2
FROM products p
WHERE p.name = 'Camiseta Básica'
AND NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id AND pi.image_url = '/images/camiseta-2.jpg');

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT p.id, '/images/camiseta-3.jpg', 'Camiseta Básica - Detalhe do tecido', 3
FROM products p
WHERE p.name = 'Camiseta Básica'
AND NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id AND pi.image_url = '/images/camiseta-3.jpg');

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT p.id, '/images/calca-1.jpg', 'Calça Jeans - Vista frontal', 1
FROM products p
WHERE p.name = 'Calça Jeans'
AND NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id AND pi.image_url = '/images/calca-1.jpg');

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT p.id, '/images/calca-2.jpg', 'Calça Jeans - Vista lateral', 2
FROM products p
WHERE p.name = 'Calça Jeans'
AND NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id AND pi.image_url = '/images/calca-2.jpg');

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT p.id, '/images/tenis-1.jpg', 'Tênis Esportivo - Vista superior', 1
FROM products p
WHERE p.name = 'Tênis Esportivo'
AND NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id AND pi.image_url = '/images/tenis-1.jpg');

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT p.id, '/images/tenis-2.jpg', 'Tênis Esportivo - Vista lateral', 2
FROM products p
WHERE p.name = 'Tênis Esportivo'
AND NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id AND pi.image_url = '/images/tenis-2.jpg');

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT p.id, '/images/tenis-3.jpg', 'Tênis Esportivo - Detalhe da sola', 3
FROM products p
WHERE p.name = 'Tênis Esportivo'
AND NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id AND pi.image_url = '/images/tenis-3.jpg');

-- 10. Verificação final
SELECT
  'Products: ' || (SELECT COUNT(*) FROM products) as products_count,
  'Variants: ' || (SELECT COUNT(*) FROM product_variants) as variants_count,
  'Images: ' || (SELECT COUNT(*) FROM product_images) as images_count;