# AsStore - E-commerce de Moda

Uma plataforma de e-commerce moderna para moda, construída com **Next.js 16**, **React 19**, **TypeScript** e **Supabase**.

## 📋 Visão Geral

AsStore é uma solução completa de e-commerce com interface responsiva, autenticação segura e integração profissional.

### ✨ Funcionalidades Principais

- ✅ Catálogo dinâmico de produtos com variantes (tamanho, cor)
- ✅ Carrossel de imagens com visualização detalhada
- ✅ Sistema de autenticação e gestão de usuários
- ✅ Carrinho de compras e checkout via WhatsApp
- ✅ Sistema de favoritos
- ✅ Gestão de endereços do cliente
- ✅ Interface responsiva com tema claro/escuro
- ✅ Busca em tempo real
- ✅ API REST completa
- ✅ Row Level Security (RLS) habilitado

## 🚀 Início Rápido

### Pré-requisitos

- Node.js 18+
- npm ou pnpm
- Conta no [Supabase](https://supabase.com)

### Instalação

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env.local
# Edite .env.local com suas credenciais
```

### Configuração do Banco de Dados

**Opção 1: Começar do Zero**

```bash
# Execute no SQL Editor do Supabase:
# migrations/complete_setup.sql
```

**Opção 2: Banco Existente**

```bash
# Execute no SQL Editor do Supabase:
# migrations/upgrade_existing.sql
```

### Executar

```bash
npm run dev
```

Acesse http://localhost:3000

## 🔧 Scripts Disponíveis

```bash
npm run dev           # Servidor de desenvolvimento
npm run build         # Build para produção
npm run start         # Inicia servidor de produção
npm run lint          # Verifica erros de código
npm run lint:fix      # Corrige erros automaticamente
npm run format        # Verifica formatação
npm run format:fix    # Formata código
npm run type-check    # Valida tipos TypeScript
```

## 📁 Estrutura do Projeto

```
asstore/
├── app/                    # Rotas e páginas (App Router)
│   ├── api/               # Endpoints da API
│   ├── admin/             # Painel administrativo
│   ├── produto/           # Detalhes do produto
│   ├── carrinho/          # Carrinho de compras
│   ├── cliente/           # Perfil do cliente
│   ├── login/             # Autenticação
│   └── ...
├── components/             # Componentes React
│   ├── ui/                # Componentes primitivos
│   └── ...
├── hooks/                  # React Hooks customizados
├── lib/                    # Utilitários e constantes
├── migrations/             # Scripts SQL do Supabase
├── styles/                 # Estilos CSS
└── public/                 # Assets estáticos
```

## 🗄️ Banco de Dados

### Tabelas Principais

| Tabela             | Descrição                         |
| ------------------ | --------------------------------- |
| `products`         | Catálogo de produtos              |
| `product_variants` | Variantes (tamanho, cor, estoque) |
| `product_images`   | Imagens dos produtos              |
| `users`            | Usuários do Supabase Auth         |
| `user_profiles`    | Perfis de usuários                |
| `orders`           | Pedidos realizados                |
| `user_addresses`   | Endereços dos usuários            |
| `user_favorites`   | Produtos favoritados              |

### Segurança

- ✅ Row Level Security (RLS) habilitado
- ✅ Políticas de leitura pública e escrita autenticada
- ✅ Variáveis de ambiente seguras

## 🔌 API Endpoints

### Produtos

```
GET    /api/products              # Listar todos
POST   /api/products              # Criar (admin)
GET    /api/products/[id]/variants # Variantes
```

### Autenticação

```
POST   /api/auth/register                 # Registrar
POST   /api/auth/resend-confirmation      # Reenviar email
```

### Perfil & Endereços

```
GET    /api/profile               # Dados do usuário
PUT    /api/profile               # Atualizar perfil
POST   /api/addresses             # Gerenciar endereços
```

### Outros

```
GET    /api/search                # Buscar produtos
POST   /api/favorites             # Gerenciar favoritos
POST   /api/checkout              # Finalizar compra
GET    /api/diagnostics           # Status do sistema
```

## 🔒 Variáveis de Ambiente

Crie `.env.local`:

```env
# Supabase (OBRIGATÓRIO)
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-publica
SUPABASE_SERVICE_ROLE_KEY=sua-chave-service-role

# WhatsApp (OBRIGATÓRIO para checkout)
NEXT_PUBLIC_WHATSAPP_NUMBER=5519998073953

# Opcional
NEXT_PUBLIC_VERCEL_ANALYTICS_ID=seu-id
NODE_ENV=development
```

## 📦 Stack Tecnológico

| Tecnologia      | Versão |
| --------------- | ------ |
| Next.js         | 16.2.1 |
| React           | 19.2.4 |
| TypeScript      | 5.7.3  |
| Tailwind CSS    | 4.2.0  |
| Supabase        | 2.99.3 |
| React Hook Form | 7.54.1 |
| Zod             | 3.24.1 |

## 🐛 Troubleshooting

### Erro de Permissão

```bash
# Execute no SQL Editor do Supabase:
# migrations/fix_database_permissions.sql
```

### Build Falhando

```bash
npm run type-check    # Verificar tipos
npm run lint          # Verificar código
```

### Servidor não Inicia

- Verifique `.env.local`
- Confirme conexão Supabase
- Limpe cache: `rm -rf .next node_modules && npm install`

## 📖 Documentação Adicional

- [DATABASE_SETUP.md](./DATABASE_SETUP.md) - Configuração do banco
- [DEVELOPMENT.md](./DEVELOPMENT.md) - Guia de desenvolvimento
- [migrations/](./migrations/) - Scripts SQL

## 🤝 Contribuindo

1. Crie uma branch: `git checkout -b feature/MeuFeature`
2. Commit: `git commit -m 'Add MeuFeature'`
3. Push: `git push origin feature/MeuFeature`
4. Abra um Pull Request

## 📄 Licença

MIT - Veja [LICENSE](./LICENSE) para detalhes

## 📞 Suporte

- 📱 WhatsApp: [Chat](https://wa.me/5519998073953)
- 📧 Email: contato@asstore.com.br
- 🐛 Issues: [GitHub Issues](../../issues)

---

**Desenvolvido com ❤️ pela equipe AsStore** | [Website](https://asstore.com.br)
