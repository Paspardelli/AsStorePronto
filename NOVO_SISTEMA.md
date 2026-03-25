# 🎯 NOVO SISTEMA - GUIA DE USO COMPLETO

## ✅ O Que Foi Implementado

### 1️⃣ **Banco de Dados Atualizado**

- ✅ Tabela `user_profiles` - Perfis completos dos usuários
- ✅ Tabela `user_addresses` - Endereços cadastrados
- ✅ Tabela `orders` - Pedidos dos clientes
- ✅ Tabela `order_items` - Itens de cada pedido
- ✅ Tabela `stock_history` - Histórico de movimentação de estoque

**Arquivo de migração:** `migrations/create_orders_and_profiles.sql`

### 2️⃣ **APIs Implementadas**

#### `/api/orders` - Gerenciar Pedidos

- **POST** - Criar novo pedido
- **GET** - Listar pedidos do usuário autenticado
- **PATCH** - Atualizar status do pedido

#### `/api/addresses` - Gerenciar Endereços

- **GET** - Listar todos os endereços do usuário
- **POST** - Criar novo endereço
- **PATCH** - Atualizar um endereço
- **DELETE** - Deletar um endereço

#### `/api/profile` - Gerenciar Perfil

- **GET** - Obter dados do perfil do usuário
- **POST** - Criar perfil inicial
- **PATCH** - Atualizar dados do perfil

#### `/api/checkout` - Finalizar Pedido no WhatsApp

- **POST** - Preparar pedido formatado para WhatsApp
- **GET** - Obter detalhes de um pedido

### 3️⃣ **Páginas do Cliente**

#### `/cliente` 📊 Dashboard

- Visualizar informações pessoais
- Ver todos os pedidos realizados
- Acompanhar status dos pedidos
- Gerenciar endereços salvos
- Resumo da conta

#### `/cliente/editar-perfil` 👤 Editar Perfil

- Atualizar nome completo
- Atualizar telefone
- Visualizar email (somente leitura)

#### `/cliente/gerenciar-enderecos` 📍 Gerenciar Endereços

- Listar todos os endereços
- Adicionar novo endereço
- Editar endereço existente
- Deletar endereço
- Marcar como endereço padrão

### 4️⃣ **Carrinho Atualizado**

O carrinho agora integra com o novo sistema:

- Selecionar endereço de entrega antes da compra
- Criar pedido automaticamente ao finalizar
- Dar baixa no estoque quando o pedido é confirmado
- Enviar para WhatsApp com todos os dados do pedido formatados
- Redirecionar para a área do cliente após criar pedido

---

## 🚀 COMO USAR

### **PASSO 1: Executar a Migração SQL** ⚠️ IMPORTANTE

1. Acesse: https://app.supabase.com
2. Clique em seu projeto
3. Vá em **SQL Editor**
4. Clique em **New Query**
5. Abra o arquivo: `migrations/create_orders_and_profiles.sql`
6. Copie TODO o conteúdo
7. Cole no editor do Supabase
8. Clique em **Run** (ou `Ctrl+Enter`)
9. Aguarde a conclusão

**Resultado esperado:**

```
✓ Query executed successfully
```

---

### **PASSO 2: Testar o Novo Sistema**

1. Iniciar servidor:

```bash
npm run dev
```

2. Acessar a aplicação:

```
http://localhost:3000
```

3. **Fazer login ou cadastrar:**
   - Se tiver conta, faça login
   - Se não tiver, faça cadastro
   - Confirme o email

4. **Editar perfil:**
   - Clique em **Minha Conta** (será adicionado no header)
   - Vá para **Editar Perfil**
   - Preencha nome e telefone
   - Salve

5. **Adicionar endereço:**
   - Na dashboard, vá para aba **Endereços**
   - Clique em **Adicionar Novo Endereço**
   - Preencha todos os dados
   - Marque como "Endereço Padrão" se quiser
   - Salve

6. **Fazer uma compra:**
   - Vá para **Buscar Produtos**
   - Adicione alguns produtos ao carrinho
   - Vá para **Carrinho de Compras**
   - Selecione o endereço de entrega
   - Clique em **Finalizar Compra 🛒**
   - O WhatsApp abrirá com a mensagem formatada

7. **Acompanhar pedidos:**
   - Vá para **Minha Conta**
   - Na aba **Pedidos**, veja todos seus pedidos
   - Clique em um pedido para ver detalhes

---

## 📱 FORMATO DA MENSAGEM NO WHATSAPP

Quando o cliente clica em "Finalizar Compra", a seguinte mensagem é enviada:

```
🛍️ *NOVO PEDIDO - AsStore*

📋 *Número do Pedido:* ORD-20260324-00001

👤 *Cliente:*
• Nome: João Silva
• Email: joao@email.com
• Telefone: (11) 99999-9999

📦 *Itens do Pedido:*
• Camiseta Básica - Cor: Azul - Tamanho: M
  Qtd: 2 x R$ 49.90 = R$ 99.80
• Calça Jeans - Cor: Azul Escuro - Tamanho: 38
  Qtd: 1 x R$ 99.90 = R$ 99.90

💰 *Valores:*
• Subtotal: R$ 199.70
• Frete: R$ 0.00
• *TOTAL: R$ 199.70*

📍 *Endereço de Entrega:*
Rua das Flores, 123, Apto 456
Centro - São Paulo, SP
CEP: 01310-100

✅ *Status:* Aguardando confirmação

Responda com a FORMA DE PAGAMENTO 💳💰
Aceitamos PIX, Dinheiro e Crédito
```

---

## 🔧 CONFIGURAÇÃO IMPORTANTE

### **Variáveis de Ambiente**

Certifique-se de que você tem no `.env.local`:

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://sua-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon
SUPABASE_SERVICE_ROLE_KEY=sua-chave-service-role

# WhatsApp
NEXT_PUBLIC_WHATSAPP_NUMBER=5519998073953
```

---

## 📊 ESTATÍSTICAS DO ESTOQUE

O sistema agora:

- ✅ Registra cada movimentação no `stock_history`
- ✅ Reduz estoque automaticamente ao criar pedido
- ✅ Mantém histórico completo de alterações
- ✅ Registra motivo de cada alteração (order_placed, order_cancelled, return, etc)

---

## 🔒 Segurança e Permissões (RLS)

O banco está configurado com políticas de segurança:

- Usuários podem **VER APENAS seus próprios dados**
- Usuários podem **CRIAR/EDITAR/DELETAR apenas seus próprios dados**
- Admins podem **VER TUDO** (com role 'admin')

---

## 🆘 TROUBLESHOOTING

### **Erro: "Nenhum endereço cadastrado"**

- **Solução:** Vá em **Gerenciar Endereços** e adicione um novo endereço

### **Erro: "Usuário não autenticado"**

- **Solução:** Faça login em `/login` antes de acessar a área do cliente

### **Pedido não aparece em "Meus Pedidos"**

- **Solução:** Aguarde alguns segundos e recarregue a página

### **Erro ao criar endereço**

- **Solução:** Verifique se todos os campos obrigatórios estão preenchidos

### **WhatsApp não abre**

- **Solução:** Verifique se o número está correto em `NEXT_PUBLIC_WHATSAPP_NUMBER`

---

## 📈 PRÓXIMAS MELHORIAS SUGERIDAS

1. ✨ Sistema de notificações por email quando pedido é atualizado
2. ✨ Painel de admin para gerenciar pedidos
3. ✨ Sistema de cupons e descontos
4. ✨ Integração com gateway de pagamento (Stripe, Mercado Pago)
5. ✨ Rastreamento de entrega
6. ✨ Sistema de avaliações e comentários

---

## 📞 SUPORTE

Se encontrar algum erro:

1. Verifique o console do navegador (F12 - Aba Console)
2. Verifique os logs do servidor (`npm run dev`)
3. Verifique se a migração SQL foi executada com sucesso
4. Verifique as variáveis de ambiente

---

**Última atualização:** 24 de Março de 2026
**Versão:** 1.1.0 (Com Sistema de Pedidos Completo)
