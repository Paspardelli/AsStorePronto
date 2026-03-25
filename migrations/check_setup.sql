-- Script de verificação do banco de dados
-- Execute no Supabase SQL Editor para verificar se tudo está configurado

-- Verificar tabelas
SELECT
  schemaname,
  tablename,
  tableowner
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('products', 'product_variants', 'product_images')
ORDER BY tablename;

-- Verificar contagem de registros
SELECT
  'products' as table_name,
  COUNT(*) as record_count
FROM products
UNION ALL
SELECT
  'product_variants' as table_name,
  COUNT(*) as record_count
FROM product_variants
UNION ALL
SELECT
  'product_images' as table_name,
  COUNT(*) as record_count
FROM product_images;

-- Verificar foreign keys
SELECT
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_name IN ('product_variants', 'product_images');

-- Verificar RLS
SELECT
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('products', 'product_variants', 'product_images');

-- Verificar políticas RLS
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('products', 'product_variants', 'product_images')
ORDER BY tablename, policyname;