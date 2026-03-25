# 🔧 PASSO A PASSO VISUAL - CORRIGIR BANCO DE DADOS

## 1️⃣ ARQUIVO QUE VOCÊ VAI USAR

Procure nesta pasta:

```
c:\dev\AsStore\migrations\fix_database_permissions.sql
```

Abra esse arquivo [clique aqui](migrations/fix_database_permissions.sql) ou no VS Code:

- `Ctrl + P`
- Digite: `fix_database_permissions.sql`
- Pressione Enter

---

## 2️⃣ COPIAR TODO O CONTEÚDO

1. **Abra o arquivo** `migrations/fix_database_permissions.sql`
2. **Selecione TUDO**:
   - `Ctrl + A`
3. **Copie**:
   - `Ctrl + C`

Pronto! Tem o código na área de transferência.

---

## 3️⃣ IR PARA O SUPABASE

Abra seu navegador e vá para:

```
https://app.supabase.com
```

---

## 4️⃣ ENTRAR NO PROJETO

1. **Vá em "Projects"** (lado esquerdo)
2. **Encontre seu projeto** (deve ser "AsStore" ou similar)
3. **Clique nele**

Você deve ver uma dashboard com várias opções no lado esquerdo...

---

## 5️⃣ ABRIR SQL EDITOR

Na barra lateral esquerda, procure por:

- 🔧 **SQL Editor**

Clique nela.

---

## 6️⃣ CRIAR NOVA QUERY

Você verá algumas queriess já existentes.

Clique no botão **"New Query"** ou **"+"** (canto superior direito).

---

## 7️⃣ COLAR O CÓDIGO

Uma **caixa de texto branca** deve aparecer.

Clique dentro dela e:

1. **Cole**: `Ctrl + V`

Você deve ver todo o código SQL agora.

---

## 8️⃣ EXECUTAR

Clique no **botão azul "Run"** (canto inferior direito ou superior).

OU pressione: **`Ctrl + Enter`**

---

## 9️⃣ AGUARDAR

O Supabase vai processar...

Você verá:

- ⏳ "Executing..." (processando)
- ✅ "Query executed successfully" (sucesso!)

Isso vai demorar **5 a 30 segundos**.

---

## 1️⃣0️⃣ VERIFICAR RESULTADO

Você deve ver mensagens como:

```
✓ Created policy "products_select_all" on table "products"
✓ Created policy "variants_select_all" on table "product_variants"
✓ Inserted 3 new records into table "products"
```

Se vir um checkmark verde (✓) = **SUCESSO!** ✅

---

## ✅ PRONTO!

Agora você pode voltar ao seu projeto e testar:

```bash
npm run dev
```

E abrir no navegador:

```
http://localhost:3000
```

Você deve ver **3 produtos de teste** na página inicial! 🎉

---

## 🤔 PERGUNTA: O QUE FAZER SE VER ERRO?

**Erro comum 1:**

```
Error: table "products" already exists
```

**Solução:** É ok! Significa que a tabela já existe. Continue normalmente.

**Erro comum 2:**

```
Error: relation "products" does not exist
```

**Solução:** Tenta de novo. Se persistir, verifique se está no projeto correto.

**Outro erro?**

- Copie a mensagem de erro
- Compartilhe comigo
- Vou ajudar a resolver!

---

## ⏱️ TEMPO TOTAL

- Copiar arquivo: **30 segundos**
- Ir ao Supabase: **30 segundos**
- Cola e executa: **1 minuto**
- **Total: ~2 minutos** ⏱️

---

## 🎯 RESUMO DO QUE ACONTECE

O script vai:

1. ✅ **Criar 3 tabelas** (se não existirem):
   - `products` - dados dos produtos
   - `product_variants` - cores e tamanhos
   - `product_images` - imagens

2. ✅ **Configurar permissões**:
   - Todos podem **LER** ✓
   - Só a app pode **CRIAR/EDITAR** ✓

3. ✅ **Adicionar 3 produtos de teste**

4. ✅ **Verificar que tudo funciona**

---

## 🚀 E DEPOIS?

Após executar o script:

1. **Volte ao VS Code**
2. **Abra terminal**: `Ctrl + ~`
3. **Digite**: `npm run dev`
4. **Abra navegador**: http://localhost:3000

E boom! 💥 Seu site deve estar funcionando com produtos reais!

---

**Precisou de ajuda? Veja:**

- [QUICK_FIX.md](QUICK_FIX.md) - Resumo ultrarrápido
- [HOW_TO_SUPABASE.md](HOW_TO_SUPABASE.md) - Dúvidas sobre Supabase
- [DATABASE_FIX_GUIDE.md](DATABASE_FIX_GUIDE.md) - Guia completo

**Agora bora lá e executa o script!** 💪
