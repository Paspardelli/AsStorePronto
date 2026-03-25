-- Atualização do schema para suportar múltiplas imagens por produto
-- Executar no Supabase SQL Editor APÓS executar init.sql

-- Verificar se a tabela products existe
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'products') THEN
    RAISE EXCEPTION 'Tabela products não existe. Execute init.sql primeiro.';
  END IF;
END $$;

-- Nova tabela para imagens de produtos
CREATE TABLE IF NOT EXISTS product_images (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL,
  image_url TEXT NOT NULL,
  alt_text TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adicionar foreign key constraint (se não existir)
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

-- Índice para performance
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_order ON product_images(product_id, display_order);

-- Políticas RLS para product_images
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- Remover política se existir
DROP POLICY IF EXISTS "Allow anonymous read product_images" ON product_images;

CREATE POLICY "Allow anonymous read product_images" ON product_images
  FOR SELECT USING (true);

-- Limpar dados existentes antes de inserir
DELETE FROM product_images WHERE product_id IN (1, 2, 3);

-- Inserir imagens de exemplo apenas se os produtos existirem
INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT 1, '/images/camiseta-1.jpg', 'Camiseta Básica - Vista frontal', 1
WHERE EXISTS (SELECT 1 FROM products WHERE id = 1);

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT 1, '/images/camiseta-2.jpg', 'Camiseta Básica - Vista traseira', 2
WHERE EXISTS (SELECT 1 FROM products WHERE id = 1);

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT 1, '/images/camiseta-3.jpg', 'Camiseta Básica - Detalhe do tecido', 3
WHERE EXISTS (SELECT 1 FROM products WHERE id = 1);

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT 2, '/images/calca-1.jpg', 'Calça Jeans - Vista frontal', 1
WHERE EXISTS (SELECT 1 FROM products WHERE id = 2);

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT 2, '/images/calca-2.jpg', 'Calça Jeans - Vista lateral', 2
WHERE EXISTS (SELECT 1 FROM products WHERE id = 2);

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT 3, '/images/tenis-1.jpg', 'Tênis Esportivo - Vista superior', 1
WHERE EXISTS (SELECT 1 FROM products WHERE id = 3);

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT 3, '/images/tenis-2.jpg', 'Tênis Esportivo - Vista lateral', 2
WHERE EXISTS (SELECT 1 FROM products WHERE id = 3);

INSERT INTO product_images (product_id, image_url, alt_text, display_order)
SELECT 3, '/images/tenis-3.jpg', 'Tênis Esportivo - Detalhe da sola', 3
WHERE EXISTS (SELECT 1 FROM products WHERE id = 3);
(3, '/images/tenis-1.jpg', 'Tênis Esportivo - Vista superior', 1),
(3, '/images/tenis-2.jpg', 'Tênis Esportivo - Vista lateral', 2),
(3, '/images/tenis-3.jpg', 'Tênis Esportivo - Detalhe da sola', 3)
ON CONFLICT DO NOTHING;