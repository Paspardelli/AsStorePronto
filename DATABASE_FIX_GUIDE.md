# 🔧 CORREÇÃO DA CONEXÃO COM O BANCO DE DADOS

## ⚠️ Problema Identificado

```
Erro da API: {}
permission denied for table product_images
```

OU

```
Erro ao adicionar favorito
```

O banco de dados não foi completamente configurado com as permissões corretas e tabelas necessárias.

---

## ✅ SOLUÇÃO PASSO A PASSO

### **PASSO 1: Executar Script SQL de Correção**

1. Acesse: **https://app.supabase.com**
2. Faça login na sua conta
3. Clique no seu projeto (AsStore)
4. Na barra lateral, clique em **SQL Editor** (ícone de chave inglesa)
5. Clique em **New Query** (novo ícone de +)
6. Abra o arquivo: `migrations/simple_database_setup.sql`
7. **Copie TODO o conteúdo** do arquivo
8. **Cole** dentro do editor SQL do Supabase
9. Clique no botão **Run** (ou pressione `Ctrl+Enter`)
10. Aguarde a mensagem de sucesso

### **PASSO 2: Aguardar Finalização**

Você verá mensagens como:

```
✅ Políticas RLS criadas com sucesso
✅ Tabelas verificadas
✅ Dados de teste inseridos
```

Se vir **erros vermelhos**, copie a mensagem e compartilhe comigo.

---

## 🚀 PASSO 3: Testar a Conexão

Após executar o SQL, teste a conexão:

```bash
# No terminal, dentro da pasta asStore:
npm run dev

# Acesse em seu navegador:
http://localhost:3000/api/diagnostics
```

Você deve ver uma resposta JSON com:

```json
{
  "success": true,
  "diagnostics": {
    "database": {
      "connection": true,
      "tables": {
        "products": { "exists": true, "record_count": 3 },
        "product_variants": { "exists": true, "record_count": 0 },
        "product_images": { "exists": true, "record_count": 0 }
      },
      "status": "ready"
    },
    "message": "Banco de dados configurado corretamente!"
  }
}
```

---

## 📋 O QUE O SCRIPT FAZ

✅ Cria as 3 tabelas necessárias (se não existirem):

- `products` - Produtos principais
- `product_variants` - Variantes de cores/tamanhos
- `product_images` - Imagens dos produtos

✅ Configura permissões (RLS Policies) corretas:

- Qualquer pessoa pode **LER** (SELECT) produtos
- Apenas usuários autenticados podem **CRIAR/EDITAR/DELETAR**

✅ Adiciona 3 produtos de teste

✅ Verifica se tudo está funcionando

---

## 🆘 SE ALGO DER ERRADO

Se você ver erro como:

```
ERROR: table "products" already exists
```

**É com que esperar!** Significa que a tabela já existe. Ignore o erro e continue.

Se vir outro erro diferente, compartilhe o erro comigo e vou ajudar.

---

## ✨ PRÓXIMOS PASSOS APÓS CONFIGURAR

1. **Reinicia** o servidor Next.js:

   ```bash
   npm run dev
   ```

2. **Acessa** a página inicial:
   - http://localhost:3000

3. Você deve ver os 3 produtos de teste

4. Para adicionar mais produtos, vá em:
   - http://localhost:3000/admin (se tiver permissão)

---

## 📞 PRECISA DE AJUDA?

Se o erro persistir após executar o script, há 3 coisas a verificar:

1. **Variáveis de ambiente estão corretas?**
   - Arquivo `.env.local` tem `NEXT_PUBLIC_SUPABASE_URL`?
   - Tem `NEXT_PUBLIC_SUPABASE_ANON_KEY`?
   - Tem `SUPABASE_SERVICE_ROLE_KEY`?

2. **Executou o SQL inteiro?**
   - Certifique-se de copiar TODO o arquivo `fix_database_permissions.sql`
   - Não copiou só um pedaço

3. **Esperou o script terminar?**
   - O Supabase precisa de alguns segundos para processar
   - Aguarde a mensagem "✅ Script executado com sucesso"

---

**Próximo passo**: Execute o script SQL e depois rode `npm run dev` para testar! 🚀
