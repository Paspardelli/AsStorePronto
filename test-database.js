#!/bin/bash

# Script para testar conexão com banco de dados
# Uso: node test-database.js

const https = require('https');

console.log('\n' + '='.repeat(60));
console.log('🧪 TESTE DE CONEXÃO COM BANCO DE DADOS');
console.log('='.repeat(60) + '\n');

const apiKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxa2RzcWVycnNpc2hub29wbXl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1OTE0NDQsImV4cCI6MjA4OTE2NzQ0NH0.cqXM7Au4xko5G2CsrI-1CF0dLEhATsM5aTAzrlHoT2A';
const supabaseUrl = 'https://yqkdsqerrsishnoopmyy.supabase.co';

async function testConnection() {
  return new Promise((resolve) => {
    const options = {
      hostname: 'yqkdsqerrsishnoopmyy.supabase.co',
      path: '/rest/v1/products?select=id&limit=1',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    };

    https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const success = res.statusCode === 200;
        resolve({
          success,
          status: res.statusCode,
          message: success ? '✅ Conectado com sucesso!' : `❌ Erro ${res.statusCode}`
        });
      });
    }).on('error', (err) => {
      resolve({
        success: false,
        status: 0,
        message: `❌ Erro de conexão: ${err.message}`
      });
    }).end();
  });
}

async function runTests() {
  // Teste 1: Conexão básica
  console.log('📡 Testando conexão com Supabase...');
  const connection = await testConnection();
  console.log(connection.message + '\n');

  // Teste 2: Variáveis de ambiente
  console.log('🔐 Verificando variáveis de ambiente:');
  const envVars = {
    'NEXT_PUBLIC_SUPABASE_URL': !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    'NEXT_PUBLIC_SUPABASE_ANON_KEY': !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    'SUPABASE_SERVICE_ROLE_KEY': !!process.env.SUPABASE_SERVICE_ROLE_KEY
  };

  Object.entries(envVars).forEach(([key, value]) => {
    console.log(`  ${value ? '✅' : '❌'} ${key}`);
  });

  // Teste 3: Servidor Next.js
  console.log('\n🚀 Para testar completamente:');
  console.log('  1. Rode: npm run dev');
  console.log('  2. Abra: http://localhost:3000/api/diagnostics');
  console.log('  3. Você deve ver um JSON com status "ready"\n');

  // Resumo
  console.log('='.repeat(60));
  if (connection.success) {
    console.log('✅ BANCO DE DADOS ESTÁ FUNCIONANDO!');
    console.log('\nPróximos passos:');
    console.log('  1. Execute: npm run dev');
    console.log('  2. Abra: http://localhost:3000');
    console.log('  3. Você deve ver 3 produtos na página');
  } else {
    console.log('❌ BANCO DE DADOS NÃO ESTÁ CONFIGURADO');
    console.log('\nPróximos passos:');
    console.log('  1. Abra: DATABASE_SETUP.md');
    console.log('  2. Siga o passo a passo para executar o script SQL');
    console.log('  3. Volta aqui e roda este teste novamente');
  }
  console.log('='.repeat(60) + '\n');
}

runTests();
