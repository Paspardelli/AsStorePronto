-- ===========================================
-- MIGRAÇÃO: Corrigir permissões - VERSÃO AGRESSIVA
-- Execute TUDO isto no Supabase SQL Editor
-- ===========================================

-- 1. Desabilitar RLS completamente na tabela products
ALTER TABLE products DISABLE ROW LEVEL SECURITY;

-- 2. Remover TODAS as políticas (se existirem)
DROP POLICY IF EXISTS "Allow public read products" ON products;
DROP POLICY IF EXISTS "Enable read access for all users" ON products;
DROP POLICY IF EXISTS "Public read access" ON products;
DROP POLICY IF EXISTS "allow_public_read" ON products;

-- 3. Recriar UMA política simples de leitura pública
CREATE POLICY "products_public_read" ON products
  FOR SELECT
  USING (TRUE);

-- 4. Verificar status
-- Descomente e execute separadamente:
-- SELECT schemaname, tablename, rowsecurity FROM pg_tables WHERE tablename = 'products';
-- SELECT policyname, qual, cmd FROM pg_policies WHERE tablename = 'products';
-- SELECT COUNT(*) FROM products;

-- Se tudo der erro, execute isto (NUCLEAR OPTION):
-- ALTER TABLE products DISABLE ROW LEVEL SECURITY;
-- REVOKE ALL ON TABLE products FROM anon;
-- GRANT SELECT ON TABLE products TO anon;
-- GRANT USAGE ON SCHEMA public TO anon;
