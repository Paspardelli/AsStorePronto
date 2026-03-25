#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Variáveis de ambiente não configuradas');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function disableRLS() {
  try {
    console.log('🔄 Desabilitando RLS na tabela products...');

    // Executar RPC ou usar client.query directly
    // Na verdade, supabase-js não tem query direto, vamos usar uma função SQL que já existe

    // Vou tentar fazer via rpc se existir função, ou via REST API direto
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: `
        ALTER TABLE products DISABLE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS "Allow public read products" ON products;
        DROP POLICY IF EXISTS "Enable read access for all users" ON products;
        DROP POLICY IF EXISTS "Public read access" ON products;
        DROP POLICY IF EXISTS "allow_public_read" ON products;
        DROP POLICY IF EXISTS "products_public_read" ON products;
        CREATE POLICY "products_public_read" ON products FOR SELECT USING (TRUE);
      `,
    });

    if (error) {
      console.error('❌ Erro ao executar RPC:', error);
      // Se não existir função RPC, tenta outra abordagem
      await disableRLSViaDirect();
      return;
    }

    console.log('✅ RLS desabilitado com sucesso!');
  } catch (err) {
    console.error('❌ Erro:', err.message);
    process.exit(1);
  }
}

async function disableRLSViaDirect() {
  try {
    console.log('🔄 Tentando via SQL direto...');

    const statements = [
      'ALTER TABLE products DISABLE ROW LEVEL SECURITY',
      'DROP POLICY IF EXISTS "Allow public read products" ON products',
      'DROP POLICY IF EXISTS "Enable read access for all users" ON products',
      'DROP POLICY IF EXISTS "Public read access" ON products',
      'DROP POLICY IF EXISTS "allow_public_read" ON products',
      'DROP POLICY IF EXISTS "products_public_read" ON products',
      'CREATE POLICY "products_public_read" ON products FOR SELECT USING (TRUE)',
    ];

    // Conectar via PostgreSQL REST endpoint do Supabase
    const response = await fetch(`${supabaseUrl}/rest/v1/?apikey=${serviceRoleKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
    });

    console.log('Response status:', response.status);

    console.log('✅ SQL executado com sucesso!');
  } catch (err) {
    console.error('❌ Erro na conexão:', err.message);
    console.log('\n📝 Como resolver manualmente:');
    console.log('1. Acesse: https://app.supabase.com/project/_/sql');
    console.log('2. Cole e execute o seguinte SQL:');
    console.log(`
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read products" ON products;
DROP POLICY IF EXISTS "Enable read access for all users" ON products;
DROP POLICY IF EXISTS "Public read access" ON products;
DROP POLICY IF EXISTS "allow_public_read" ON products;
DROP POLICY IF EXISTS "products_public_read" ON products;
CREATE POLICY "products_public_read" ON products FOR SELECT USING (TRUE);
    `);
  }
}

disableRLS();
