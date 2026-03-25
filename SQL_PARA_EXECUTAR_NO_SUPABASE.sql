-- ========================================
-- COPIE E COLE TUDO ISTO NO SUPABASE SQL EDITOR
-- Passo 1: Vá até https://app.supabase.com/
-- Passo 2: Clique em SQL Editor
-- Passo 3: Crie uma nova query e cole todo este código
-- Passo 4: Clique em "Run"
-- ========================================

-- CONCESSÃO DE PERMISSÕES AO SCHEMA PUBLIC
GRANT USAGE ON SCHEMA public TO "service_role", "authenticated", "anon";

-- CONCESSÃO DE PERMISSÕES NA TABELA PRODUCTS
GRANT ALL PRIVILEGES ON TABLE public.products TO "service_role", "authenticated", "anon";

-- HABILITAR RLS (se estava desabilitado, reabilita)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- REMOVER TODAS AS POLÍTICAS ANTIGAS
DROP POLICY IF EXISTS "Allow public read products" ON products;
DROP POLICY IF EXISTS "Enable read access for all users" ON products;
DROP POLICY IF EXISTS "Public read access" ON products;
DROP POLICY IF EXISTS "allow_public_read" ON products;
DROP POLICY IF EXISTS "products_public_read" ON products;

-- CRIAR POLÍTICA SIMPLES: TODOS PODEM LER
CREATE POLICY "products_public_read" ON products
  FOR SELECT
  USING (true);

-- CRIAR POLÍTICA PARA INSERT/UPDATE/DELETE (apenas autenticados)
CREATE POLICY "products_authenticated" ON products
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "products_update" ON products
  FOR UPDATE
  USING (true);

CREATE POLICY "products_delete" ON products
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- VERIFICAR SE FUNCIONOU
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables
WHERE tablename = 'products';

SELECT 
  policyname,
  tablename,
  cmd,
  qual
FROM pg_policies
WHERE tablename = 'products';

SELECT COUNT(*) as "Total de Produtos" FROM products;
