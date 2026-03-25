# Imagens dos Produtos

Este diretório contém as imagens dos produtos exibidas no carrossel.

## Estrutura das Imagens

As imagens são organizadas por produto e seguem o padrão:

- `produto-1.jpg`, `produto-2.jpg`, etc. (para múltiplas imagens do mesmo produto)
- `camiseta-1.jpg`, `camiseta-2.jpg` (exemplo específico)

## Como Adicionar Imagens

1. Adicione suas imagens neste diretório
2. No banco de dados Supabase, insira os registros na tabela `product_images`:

```sql
INSERT INTO product_images (product_id, image_url, alt_text, display_order)
VALUES
  (1, '/images/camiseta-1.jpg', 'Vista frontal', 1),
  (1, '/images/camiseta-2.jpg', 'Vista traseira', 2),
  (1, '/images/camiseta-3.jpg', 'Detalhe do tecido', 3);
```

## Formatos Suportados

- JPG, PNG, WebP
- Tamanho recomendado: 800x1200px (proporção 3:4)
- Tamanho máximo: 2MB por imagem

## URLs Externas

Você também pode usar URLs externas (Unsplash, etc.) diretamente no banco de dados.
