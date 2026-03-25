# Contribuindo para AsStore

Obrigado por contribuir para o AsStore! Este documento descreve como fazer isso.

## 📋 Código de Conduta

Todos os contribuidores devem seguir nosso código de conduta:

- Sê respeitoso e inclusivo
- Foco em feedback construtivo
- Rejeita comportamento abusivo

## 🚀 Como Contribuir

### 1. Reportar Bugs

Encontrou um bug? Abra uma [Issue](../../issues/new?template=bug_report.md) com:

- Descrição clara do problema
- Passos para reproduzir
- Comportamento esperado
- Informações do seu ambiente (OS, Node.js version)

### 2. Sugerir Melhorias

Tem uma ideia? Abra uma [Issue](../../issues/new?template=feature_request.md) com:

- Descrição clara da funcionalidade
- Por que seria útil
- Possível implementação (opcional)

### 3. Pull Requests

#### Configuração

```bash
# 1. Fork o repositório
# 2. Clone sua fork
git clone https://github.com/seu-usuario/asstore.git
cd asstore

# 3. Crie uma branch
git checkout -b feature/minha-feature

# 4. Faça suas mudanças
# 5. Teste tudo
npm run lint:fix
npm run format:fix
npm run type-check
npm run build
```

#### Submeter PR

1. Push para sua fork: `git push origin feature/minha-feature`
2. Abra um Pull Request no repositório principal
3. Descreva suas mudanças claramente
4. Referencie uma Issue se applicável (`Closes #123`)

#### Critérios de Aceitação

- ✅ Código segue os padrões do projeto
- ✅ Testes passam (`npm run build`)
- ✅ Sem quebras de tipos (`npm run type-check`)
- ✅ Código formatado (`npm run format:fix`)
- ✅ Sem console.log desnecessários
- ✅ Documentação atualizada

## 📝 Padrões de Código

### Formatação

Usamos Prettier. Antes de fazer push:

```bash
npm run format:fix
npm run lint:fix
```

### Commits

Siga este padrão:

```
type(scope): descrição curta

Descrição mais detalhada se necessário.
Explique o porquê, não o quê.

Fecha #123
```

**Types**:

- `feat`: Nova funcionalidade
- `fix`: Correção de bug
- `docs`: Mudanças na documentação
- `style`: Formatação (sem mudar lógica)
- `refactor`: Refatoração de código
- `perf`: Melhoria de performance
- `test`: Adicionar ou atualizar testes
- `chore`: Tarefas de build, dependências, etc

**Exemplo**:

```
feat(product): adicionar filtro por categoria

Permite que usuários filtrem produtos por
categoria selecionada no sidebar.

Closes #42
```

### Nomenclatura

- `camelCase` para variáveis e funções
- `PascalCase` para componentes React
- `UPPER_SNAKE_CASE` para constantes
- Nomes descritivos (não `x`, `data`, `temp`)

```typescript
// ✅ BOM
const getProductsByCategory = (categoryId: string) => {
  const CACHE_DURATION = 3600;
  return fetchProducts(categoryId);
};

function ProductCard({ product }: ProductCardProps) {
  // ...
}

// ❌ RUIM
const fetch = (id) => {};
function pc({ p }: any) {}
```

## 🧪 Antes de Fazer Push

```bash
# 1. Lint
npm run lint:fix

# 2. Formatação
npm run format:fix

# 3. Type checking
npm run type-check

# 4. Build
npm run build

# 5. Teste manualmente
npm run dev
```

## 📚 Estrutura do Projeto

Veja [DEVELOPMENT.md](./DEVELOPMENT.md) para detalhes completos.

## 🤔 Dúvidas?

- 📖 Leia a [documentação](./README.md)
- 💬 Abra uma [Discussion](../../discussions)
- 📧 Entre em contato: contato@asstore.com.br

## 📄 Licença

Ao contribuir, você concorda que suas contribuições serão licenciadas sob a [Licença MIT](./LICENSE).

---

**Obrigado por contribuir para tornar AsStore melhor! 🎉**
