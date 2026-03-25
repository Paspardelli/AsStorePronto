-- Script para adicionar produtos em promoção e configurar vendas
-- Execute este script após a migration add_promotion_sales_fields.sql

-- Verificar se a coluna description existe, se não, adicionar
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'description'
  ) THEN
    ALTER TABLE products ADD COLUMN description TEXT;
  END IF;
END $$;

-- Atualizar produtos existentes para promoção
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

-- Adicionar novos produtos em promoção
INSERT INTO products (name, price, category, image_url, description, is_promotion, original_price, sales_count) VALUES
('Tênis Nike Air Max', 299.90, 'Calçados', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&h=500&fit=crop', 'Tênis Nike Air Max com tecnologia de amortecimento', true, 399.90, 45),
('Conjunto Adidas', 179.90, 'Conjuntos', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&h=500&fit=crop', 'Conjunto moletom Adidas completo', true, 249.90, 32),
('Boné New Era', 59.90, 'Acessórios', 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500&h=500&fit=crop', 'Boné New Era 59Fifty clássico', true, 89.90, 28),
('Short Jeans Levi''s', 79.90, 'Calças', 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=500&h=500&fit=crop', 'Short jeans Levi''s destroyed', true, 119.90, 20);

-- Adicionar variantes para os novos produtos
-- Tênis Nike Air Max (id será o próximo)
INSERT INTO product_variants (product_id, size, color, stock) VALUES
((SELECT id FROM products WHERE name = 'Tênis Nike Air Max'), '39', 'Preto', 8),
((SELECT id FROM products WHERE name = 'Tênis Nike Air Max'), '40', 'Preto', 12),
((SELECT id FROM products WHERE name = 'Tênis Nike Air Max'), '41', 'Preto', 6),
((SELECT id FROM products WHERE name = 'Tênis Nike Air Max'), '42', 'Preto', 10);

-- Conjunto Adidas
INSERT INTO product_variants (product_id, size, color, stock) VALUES
((SELECT id FROM products WHERE name = 'Conjunto Adidas'), 'P', 'Preto', 15),
((SELECT id FROM products WHERE name = 'Conjunto Adidas'), 'M', 'Preto', 20),
((SELECT id FROM products WHERE name = 'Conjunto Adidas'), 'G', 'Preto', 18),
((SELECT id FROM products WHERE name = 'Conjunto Adidas'), 'GG', 'Preto', 12);

-- Boné New Era
INSERT INTO product_variants (product_id, size, color, stock) VALUES
((SELECT id FROM products WHERE name = 'Boné New Era'), 'Único', 'Preto', 25),
((SELECT id FROM products WHERE name = 'Boné New Era'), 'Único', 'Branco', 20);

-- Short Jeans Levi's
INSERT INTO product_variants (product_id, size, color, stock) VALUES
((SELECT id FROM products WHERE name = 'Short Jeans Levi''s'), '38', 'Azul', 14),
((SELECT id FROM products WHERE name = 'Short Jeans Levi''s'), '40', 'Azul', 16),
((SELECT id FROM products WHERE name = 'Short Jeans Levi''s'), '42', 'Azul', 12),
((SELECT id FROM products WHERE name = 'Short Jeans Levi''s'), '44', 'Azul', 8);

-- Atualizar vendas do Tênis Esportivo existente para ser um dos mais vendidos
UPDATE products SET sales_count = 50 WHERE name = 'Tênis Esportivo';

-- Verificar os produtos em promoção
SELECT name, price, original_price, sales_count, is_promotion
FROM products
WHERE is_promotion = true
ORDER BY sales_count DESC;