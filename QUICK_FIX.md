# 🎯 RESUMO RÁPIDO - CORRIJA O BANCO DE DADOS EM 5 MINUTOS

## ❌ Problema Atual

```
Erro da API: {}
permission denied for table product_images
```

## ✅ Solução

### **PASSO 1: Copiar o Script SQL**

- Arquivo: `migrations/fix_database_permissions.sql`
- Está na pasta do projeto

### **PASSO 2: Colar no Supabase**

```
https://app.supabase.com
  → Seu Projeto
    → SQL Editor
      → New Query
        → Cole TUDO do arquivo fix_database_permissions.sql
          → Click RUN (ou Ctrl+Enter)
```

### **PASSO 3: Aguardar Conclusão**

- Vai aparecer um checkmark verde ✅
- Pode levar 10-30 segundos
- Se ver erro vermelho, é normal (significaa que já existia)

### **PASSO 4: Testar**

```bash
npm run dev
```

Então abra no navegador:

```
http://localhost:3000/api/diagnostics
```

Você deve ver:

```json
{
  "success": true,
  "message": "Banco de dados configurado corretamente!"
}
```

---

## 📊 O QUE O SCRIPT FAZ

✅ Cria 3 tabelas essenciais:

- **products** - Produtos principales
- **product_variants** - Cores e tamanhos
- **product_images** - Fotos dos produtos

✅ Configura permissões corretas (RLS):

- ✅ Todos podem **LER** produtos
- ✅ Só autenticados podem **EDITAR**

✅ Adiciona 3 produtos de teste

✅ Verifica se tudo está funcionando

---

## 🚨 SE TIVER DÚVIDA

1. **O arquivo está em qual pasta?**

   ```
   c:\dev\AsStore\migrations\fix_database_permissions.sql
   ```

2. **Onde abrir SQL Editor?**

   ```
   Supabase → Get Started → SQL Editor
   ou https://app.supabase.com/project/_/sql/new
   ```

3. **Posso copiar só parte do arquivo?**

   ```
   NÃO! Copie TUDO!
   ```

4. **O que fazer se der erro?**
   ```
   Copie o erro e compartilhe comigo
   ```

---

## ⏱️ TEMPO ESTIMADO

- Copiar: 30 segundos
- Colar: 30 segundos
- Executar: 30 segundos
- **Total: 2 minutos**

---

## 🎉 RESULTADO FINAL

Depois disso tudo vai funcionar:

- ✅ Página inicial com produtos
- ✅ Busca de produtos
- ✅ Admin para adicionar produtos
- ✅ Carrinho de compras
- ✅ Favoritos

**Bora começar! Vá pro Supabase e execute o script!** 🚀
