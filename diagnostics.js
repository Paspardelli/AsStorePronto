#!/usr/bin/env node

/**
 * Script de diagnóstico do Banco de Dados AsStore
 * Executa no terminal durante o desenvolvimento
 *
 * Uso: node diagnostics.js
 */

const https = require('https');

async function checkDatabase() {
  console.log('\n' + '='.repeat(60));
  console.log('🔍 DIAGNÓSTICO DO BANCO DE DADOS - AsStore');
  console.log('='.repeat(60) + '\n');

  try {
    const response = await new Promise((resolve, reject) => {
      https
        .get(
          'https://yqkdsqerrsishnoopmyy.supabase.co/rest/v1/?apikey=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxa2RzcWVycnNpc2hub29wbXl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1OTE0NDQsImV4cCI6MjA4OTE2NzQ0NH0.cqXM7Au4xko5G2CsrI-1CF0dLEhATsM5aTAzrlHoT2A',
          (res) => {
            resolve(res.statusCode === 200);
          }
        )
        .on('error', () => {
          reject('Não conseguiu conectar ao Supabase');
        });
    });

    console.log('✅ Conexão com Supabase:', response ? 'OK' : 'FALHA');
  } catch (err) {
    console.log('❌ Conexão com Supabase:', err);
  }

  console.log('\n📋 PRÓXIMOS PASSOS:\n');
  console.log('1️⃣  Acesse: https://app.supabase.com');
  console.log('2️⃣  Clique em: SQL Editor');
  console.log('3️⃣  Cole o conteúdo de: migrations/simple_database_setup.sql');
  console.log('4️⃣  Clique em: Run');
  console.log('5️⃣  Aguarde a conclusão');
  console.log('6️⃣  Teste em: http://localhost:3000/api/diagnostics\n');

  console.log('📖 Leia o guia completo: DATABASE_FIX_GUIDE.md\n');
  console.log('='.repeat(60) + '\n');
}

checkDatabase();
