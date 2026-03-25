-- Script alternativo para adicionar produtos em promoção
-- Use este se o script principal não funcionar

-- Primeiro, garantir que temos os campos necessários
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'is_promotion'
  ) THEN
    ALTER TABLE products ADD COLUMN is_promotion BOOLEAN DEFAULT FALSE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'original_price'
  ) THEN
    ALTER TABLE products ADD COLUMN original_price DECIMAL(10, 2);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'sales_count'
  ) THEN
    ALTER TABLE products ADD COLUMN sales_count INTEGER DEFAULT 0;
  END IF;
END $$;

-- Atualizar produtos existentes para promoção (sem usar description)
UPDATE products SET
  is_promotion = true,
  original_price = 49.90,
  sales_count = 25
WHERE name = 'Camiseta Básica';

UPDATE products SET
  is_promotion = true,
  original_price = 129.90,
  sales_count = 15
WHERE name = 'Calça Jeans';

-- Adicionar novos produtos em promoção (sem description se não existir)
INSERT INTO products (name, price, category, image_url, is_promotion, original_price, sales_count)
SELECT 'Tênis Nike Air Max', 299.90, 'Calçados', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&h=500&fit=crop', true, 399.90, 45
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Tênis Nike Air Max');

INSERT INTO products (name, price, category, image_url, is_promotion, original_price, sales_count)
SELECT 'Conjunto Adidas', 179.90, 'Conjuntos', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&h=500&fit=crop', true, 249.90, 32
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Conjunto Adidas');

INSERT INTO products (name, price, category, image_url, is_promotion, original_price, sales_count)
SELECT 'Boné New Era', 59.90, 'Acessórios', 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500&h=500&fit=crop', true, 89.90, 28
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Boné New Era');

INSERT INTO products (name, price, category, image_url, is_promotion, original_price, sales_count)
SELECT 'Short Jeans Levi''s', 79.90, 'Calças', 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=500&h=500&fit=crop', true, 119.90, 20
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Short Jeans Levi''s');

-- Adicionar mais produtos de exemplo para todas as categorias
INSERT INTO products (name, price, category, image_url, is_promotion, original_price, sales_count)
SELECT 'Camisa Polo Lacoste', 149.90, 'Parte Superior', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=500&fit=crop', false, null, 35
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Camisa Polo Lacoste');

INSERT INTO products (name, price, category, image_url, is_promotion, original_price, sales_count)
SELECT 'Calça Jeans Levi''s', 199.90, 'Parte Inferior', 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&h=500&fit=crop', false, null, 28
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Calça Jeans Levi''s');

INSERT INTO products (name, price, category, image_url, is_promotion, original_price, sales_count)
SELECT 'Corrente Prata', 89.90, 'Acessórios', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500&h=500&fit=crop', false, null, 22
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Corrente Prata');

INSERT INTO products (name, price, category, image_url, is_promotion, original_price, sales_count)
SELECT 'Mochila Nike', 129.90, 'Acessórios', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=500&fit=crop', false, null, 18
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Mochila Nike');

INSERT INTO products (name, price, category, image_url, is_promotion, original_price, sales_count)
SELECT 'Conjunto Infantil', 79.90, 'Infantil', 'https://images.unsplash.com/photo-1503944168849-1ac0043f24a8?w=500&h=500&fit=crop', false, null, 15
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Conjunto Infantil');

-- Atualizar vendas do Tênis Esportivo existente
UPDATE products SET sales_count = 50 WHERE name = 'Tênis Esportivo';

-- Verificar resultado
SELECT name, price, original_price, sales_count, is_promotion
FROM products
WHERE is_promotion = true OR sales_count > 0
ORDER BY sales_count DESC;