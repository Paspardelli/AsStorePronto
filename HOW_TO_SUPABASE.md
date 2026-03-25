# 📍 COMO ACESSAR O SUPABASE SQL EDITOR

## ⚠️ SE VOCÊ QUER CORRIGIR O ERRO DO BANCO RÁPIDO:

### OPÇÃO 1: Via Link Direto (Mais Rápido)

1. Abra em seu navegador:

   ```
   https://app.supabase.com/project/yqkdsqerrsishnoopmyy/sql/new
   ```

2. Uma caixa de texto vai aparecer

3. Cole o conteúdo do arquivo `migrations/fix_database_permissions.sql`

4. Clique em `Run` ou pressione `Ctrl + Enter`

5. **Pronto!** ✅

---

### OPÇÃO 2: Via Interface (Se o link acima não funcionou)

1. Vá para: https://app.supabase.com

2. **Faça login** com sua conta (se não estiver logado)

3. Você verá sua lista de projetos

4. **Clique em seu projeto** chamado algo como:
   - "AsStore"
   - "My Project"
   - Ou o nome que você deu

5. **Na coluna da esquerda**, procure por:
   - 🔧 "SQL Editor" (ícone quadradinho)
   - OU "Development" → "SQL"

6. Clique em **"New Query"** ou o botão **"+"**

7. Uma caixa de texto branca vai aparecer

8. **Cole o arquivo inteiro**: `migrations/fix_database_permissions.sql`

9. Clique no **botão azul "Run"** (canto direito)

10. **Aguarde** alguns segundos (vai aparecer ✓ verde)

---

## 📝 ESTRUTURA DO SUPABASE

```
Seu Projeto (AsStore)
│
├─ 🏠 Home
├─ 📊 Tables
├─ 🔧 SQL Editor  ← CLIQUE AQUI
├─ 🔐 Auth
├─ 🔌 API
└─ ⚙️ Settings
```

---

## ⌨️ SE VOCÊ USA SUPABASE CLI (Terminal)

```bash
# Se tiver CLI instalada, pode rodar assim:
supabase db reset

# Ou visualizar dados:
supabase db pull
```

(Mas é mais fácil usar a interface gráfica)

---

## ✅ COMO SABER QUE DEU CERTO

Você verá mensagens no Supabase como:

```
✓ Query executed successfully (in 0.235ms)
```

E valores tipo:

```
table_name: "products"
rls_enabled: true
total_records: 3
```

---

## 🆘 SE TIVER DÚVIDA

**Pergunta ideal no Supabase Chat:**

> "Onde fico acessar o SQL Editor para executar um script?"

**Resposta deles:**

> "Dashboard → SQL Editor → New Query"

---

## 💡 DICA PRO

Se você quiser **verificar que as tabelas foram criadas**:

1. Vá em **"Tables"** (na coluna esquerda)
2. Você deve ver:
   - `products`
   - `product_variants`
   - `product_images`

Se ver essas 3 tabelas = **SUCESSO!** ✅

---

**Agora vá executar o script!** 🚀
