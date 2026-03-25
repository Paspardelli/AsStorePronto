-- Script opcional: Adicionar variantes básicas aos produtos existentes
-- Execute APENAS se quiser adicionar tamanhos e cores aos seus produtos

-- Adicionar variantes para produtos que não têm nenhuma
INSERT INTO product_variants (product_id, size, color, stock)
SELECT
  p.id::uuid,
  CASE (random() * 3)::int
    WHEN 0 THEN 'M'
    WHEN 1 THEN 'L'
    WHEN 2 THEN 'S'
    ELSE 'G'
  END as size,
  CASE (random() * 3)::int
    WHEN 0 THEN 'Preto'
    WHEN 1 THEN 'Branco'
    WHEN 2 THEN 'Azul'
    ELSE 'Cinza'
  END as color,
  (random() * 20 + 5)::int as stock
FROM products p
WHERE NOT EXISTS (
  SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id
)
LIMIT 16;  -- Para seus 16 produtos

-- Verificar resultado
SELECT
  p.name,
  COUNT(pv.id) as variants_count,
  STRING_AGG(DISTINCT pv.size || '-' || pv.color, ', ') as variants
FROM products p
LEFT JOIN product_variants pv ON p.id = pv.product_id
GROUP BY p.id, p.name
ORDER BY p.name;