# Guia de Desenvolvimento - AsStore

Documento completo para desenvolvedores que trabalham no projeto AsStore.

## 🔧 Ambiente de Desenvolvimento

### Ferramentas Recomendadas

- **IDE**: VS Code com extensões:
  - TypeScript Vue Plugin
  - ESLint
  - Prettier - Code Formatter
  - Supabase Extension
  - Thunder Client ou Insomnia (para testar APIs)

### Configuração Inicial

```bash
# 1. Clone o repositório
git clone <repo-url>
cd asstore

# 2. Instale dependências
npm install

# 3. Configure variáveis de ambiente
cp .env.example .env.local
# Adicione suas credenciais do Supabase

# 4. Database setup
# Acesse SQL Editor no Supabase e execute:
# - migrations/complete_setup.sql (novo banco)
# OU
# - migrations/upgrade_existing.sql (banco existente)

# 5. Inicie o servidor
npm run dev
```

## 📁 Estrutura de Pasta

### `app/` - Rotas Next.js

```
app/
├── api/                   # Endpoints da API REST
│   ├── products/         # Gerenciar produtos
│   ├── auth/             # Autenticação
│   ├── profile/          # Perfil do usuário
│   ├── addresses/        # Endereços
│   ├── favorites/        # Favoritos
│   ├── orders/           # Pedidos
│   ├── search/           # Busca
│   └── diagnostics       # Status do sistema
├── carrinho/             # Carrinho de compras
├── cliente/              # Área do cliente
├── login/                # Login
├── register/             # Registro
├── produto/[id]/         # Detalhes do produto
└── layout.tsx            # Layout raiz
```

### `components/` - Componentes React

```
components/
├── ui/                   # Componentes primitivos (shadcn/ui)
│   ├── button.tsx
│   ├── dialog.tsx
│   ├── card.tsx
│   └── ...
├── header.tsx            # Navegação principal
├── footer.tsx            # Rodapé
├── product-card.tsx      # Card de produto
├── product-grid.tsx      # Grid de produtos
└── ...
```

### `hooks/` - React Hooks Customizados

```
hooks/
├── useAuth.tsx           # Gerenciar autenticação
├── useProducts.ts        # Gerenciar produtos
└── use-toast.ts          # Sistema de notificações
```

### `lib/` - Utilitários

```
lib/
├── supabase.ts           # Cliente Supabase
├── config.ts             # Configurações
├── constants.ts          # Constantes da app
├── getProducts.ts        # Busca de produtos
└── utils.ts              # Funções auxiliares
```

### `migrations/` - Scripts SQL

```
migrations/
├── complete_setup.sql              # Setup completo do banco
├── upgrade_existing.sql            # Upgrade de banco existente
├── fix_database_permissions.sql    # Corrigir permissões RLS
└── ...
```

## 🔐 Padrões de Segurança

### Variáveis de Ambiente

- **Públicas** (prefixo `NEXT_PUBLIC_`): Expostas ao cliente
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_WHATSAPP_NUMBER`

- **Privadas** (sem prefixo): Apenas no servidor
  - `SUPABASE_SERVICE_ROLE_KEY`

### Row Level Security (RLS)

O banco usa RLS para segurança. Políticas configuradas em:

- **products**: SELECT público, INSERT/UPDATE/DELETE autenticado
- **user_profiles**: Usuário só acessa seu próprio perfil
- **user_addresses**: Usuário só acessa seus endereços

### Autenticação

- Usuários devem fazer login para comprar
- Token JWT no cookie (via Supabase)
- `useAuth()` hook gerencia estado global

## 📝 Padrões de Código

### TypeScript

```typescript
// ✅ BOM: Tipos explícitos
interface Product {
  id: string;
  name: string;
  price: number;
  variants: ProductVariant[];
}

async function getProduct(id: string): Promise<Product> {
  // ...
}

// ❌ RUIM: Sem tipos
const product = getProduct(id);
```

### React Components

```typescript
// ✅ BOM: Componentes funcionais com tipos
interface ProductCardProps {
  product: Product;
  onAddToCart: (id: string) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return <div>...</div>;
}

// ❌ RUIM: Sem propriedades tipadas
const ProductCard = (props: any) => {
  return <div>...</div>;
};
```

### API Routes

```typescript
// ✅ BOM: Tipado com validação
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

const ProductSchema = z.object({
  name: z.string().min(1),
  price: z.number().positive(),
});

export async function POST(request: Request) {
  const data = ProductSchema.parse(await request.json());
  // ...
}
```

### Tratamento de Erros

```typescript
// ✅ BOM: Erros tratados e tipados
try {
  const { data, error } = await supabase.from('products').select('*');

  if (error) {
    console.error('Database error:', error.message);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }

  return NextResponse.json(data);
} catch (err) {
  console.error('Unexpected error:', err);
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}
```

## 🧪 Testes & Verificações

### Linting

```bash
# Verificar erros
npm run lint

# Corrigir automaticamente
npm run lint:fix
```

### Formatação

```bash
# Verificar formatação
npm run format

# Formatar código
npm run format:fix
```

### Type Checking

```bash
npm run type-check
```

### Build

```bash
npm run build
```

## 🚀 Deployando para Produção

### Vercel (Recomendado)

```bash
# 1. Faça push para main
git push origin main

# 2. Vercel detecta automaticamente e faz deploy
# Acesse: https://vercel.com/dashboard

# 3. Configure variáveis de ambiente em:
# Settings -> Environment Variables
```

### Manual

```bash
# 1. Build
npm run build

# 2. Teste localmente
npm run start

# 3. Deploy manualmente (seu servidor)
# Copie os arquivos para seu servidor
# Configure as variáveis de ambiente
```

### Variáveis de Ambiente em Produção

No painel Vercel ou seu servidor, configure:

```env
NEXT_PUBLIC_SUPABASE_URL=<url-produção>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<chave-produção>
SUPABASE_SERVICE_ROLE_KEY=<service-role-produção>
NEXT_PUBLIC_WHATSAPP_NUMBER=<seu-número>
```

## 📊 Estrutura do Banco de Dados

### Products

```sql
CREATE TABLE products (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2),
  category VARCHAR(100),
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### Product Variants

```sql
CREATE TABLE product_variants (
  id UUID PRIMARY KEY,
  product_id UUID REFERENCES products(id),
  size VARCHAR(50),
  color VARCHAR(50),
  stock INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### User Profiles

```sql
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  full_name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT now()
);
```

## 🐛 Troubleshooting Comum

### "permission denied for table products"

```bash
# Execute no SQL Editor do Supabase:
# migrations/fix_database_permissions.sql
```

### "Supabase not configured"

```bash
# Verifique .env.local:
cat .env.local
# Deve ter NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### Build failure

```bash
# 1. Limpe cache
rm -rf .next node_modules
npm install

# 2. Verifique tipos
npm run type-check

# 3. Verifique erros
npm run lint
```

### Usuário não consegue fazer login

```bash
# 1. Verifique se auth está habilitado no Supabase
# 2. Confirme Email (se necessário) está configurado
# 3. Teste em /api/diagnostics
```

## 🔗 Recursos Úteis

- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [TypeScript Docs](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [React Hooks](https://react.dev/reference/react/hooks)
- [shadcn/ui Docs](https://ui.shadcn.com/)

## 📞 Suporte para Desenvolvedores

Dúvidas? Consulte:

1. Documentação em `migrations/` e arquivos `.md` da raiz
2. Código de exemplo em componentes e rotas existentes
3. GitHub Issues

---

**Última atualização**: 24/03/2026
