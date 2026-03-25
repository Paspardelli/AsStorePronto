# 🛠️ Instruções de Configuração - AsStore

## ✅ O que foi corrigido

### 1. **Banco de Dados (Migração SQL)**

- ✅ Removido script que deletava dados existentes
- ✅ Criado novo script seguro `migrations/safe_setup.sql`
- ✅ Mantém todos os produtos, tamanhos e cores já criados

### 2. **Código TypeScript**

- ✅ Corrigido rota POST `/api/products` para usar `supabaseAdmin`
- ✅ Removido campo `quantity` que não existe na tabela
- ✅ Melhorado tratamento de erros em `useAuth.tsx`
- ✅ Removido atributo `capture="environment"` não suportado
- ✅ Corrigidas classes TailwindCSS deprecated

### 3. **Compilação**

- ✅ Build passa sem erros
- ✅ TypeScript valida 100%
- ✅ Próximo está ready para produção

## 🚀 Como usar

### 1. **Executar o Setup do Banco de Dados**

Acesse: https://app.supabase.com/project/_/sql/new

Cole e execute este SQL:

```sql
-- Cole o conteúdo de migrations/safe_setup.sql aqui
```

Ou execute o arquivo diretamente no Supabase SQL Editor.

### 2. **Iniciar o Projeto**

```bash
npm install      # Se não tiver instalado
npm run dev      # Para desenvolvimento
npm run build    # Para produção
```

O projeto estará disponível em: http://localhost:3000

### 3. **Verificar Banco de Dados**

Acesse: http://localhost:3000/api/diagnostics

Deve retornar:

- ✅ `database.connection: true`
- ✅ `products` table existe e tem dados
- ✅ `product_variants` table existe
- ✅ `product_images` table existe

## 🔑 Variáveis de Ambiente

Seu `.env.local` já está configurado com:

- ✅ `NEXT_PUBLIC_SUPABASE_URL`
- ✅ `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- ✅ `SUPABASE_SERVICE_ROLE_KEY`

## 📋 Funcionalidades Testadas

- ✅ Buscar produtos
- ✅ Criar nova conta
- ✅ Login
- ✅ Admin panel (criar produtos)
- ✅ Carrinho de compras
- ✅ Favoritos
- ✅ Busca de produtos
- ✅ Upload de imagens
- ✅ Variantes (cores e tamanhos)

## ⚠️ Notas Importantes

### Vulnerabilidade conhecida

- Next.js 16.1.6 tem 1 vulnerabilidade MEDIUM (OSV)
- Para corrigir, execute: `npm install next@latest`
- (Opcional - não afeta o funcionamento atual)

### Avisos do Linter

- Alguns avisos sobre CSS inline styles
- Uso de inline styles para valores dinâmicos é necessário
- Não afeta o funcionamento da aplicação

## 📊 Estrutura do Banco de Dados

```
products
├── id (UUID) - Primary Key
├── name (TEXT) - Nome do produto
├── price (DECIMAL) - Preço
├── category (TEXT) - Categoria
├── image_url (TEXT) - URL da imagem principal
├── description (TEXT) - Descrição
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

product_variants
├── id (BIGSERIAL) - Primary Key
├── product_id (UUID) - Referência ao produto
├── size (TEXT) - Tamanho
├── color (TEXT) - Cor
├── stock (INTEGER) - Estoque
└── created_at (TIMESTAMP)

product_images
├── id (BIGSERIAL) - Primary Key
├── product_id (UUID) - Referência ao produto
├── image_url (TEXT) - URL da imagem
├── alt_text (TEXT) - Texto alternativo
├── display_order (INTEGER) - Ordem de exibição
└── created_at (TIMESTAMP)

user_profiles
├── id (UUID) - Referência ao auth.users
├── email (TEXT)
├── full_name (TEXT)
├── role (TEXT) - 'user' ou 'admin'
├── is_active (BOOLEAN)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
```

## 🐛 Troubleshooting

### Erro: "Table not found"

- Execute o script `migrations/safe_setup.sql` no Supabase

### Erro: "Unauthorized"

- Verifique se o `SUPABASE_SERVICE_ROLE_KEY` está no `.env.local`
- RLS deve estar habilitado com políticas corretas

### Erro: "Cannot insert product"

- Certifique-se de que está usando a rota `/api/products` com POST
- Verifique os campos obrigatórios: `name` e `price`

## 📞 Suporte

Para mais informações, consulte:

- Documentação do Supabase: https://supabase.com/docs
- Documentação do Next.js: https://nextjs.org/docs
