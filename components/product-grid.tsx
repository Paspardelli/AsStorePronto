'use client';

import { useState } from 'react';
import { ProductCard } from './product-card';
import { Button } from '@/components/ui/button';
import { useProducts } from '@/hooks/useProducts';
import { CONTACT_CONFIG } from '@/lib/config';

const categories = [
  'Mais vendidos',
  'Camisetas',
  'Calças',
  'Conjuntos',
  'Calçados',
  'Acessórios',
  'Infantil',
];

// Mapeamento de categorias baseado na localização no corpo
const categoryMapping = {
  Camisetas: [
    'camisetas',
    'camisas',
    'regatas',
    'blusas',
    'tops',
    'camiseta',
    'camisa',
    'regata',
    'blusa',
  ],
  Calças: ['calças', 'shorts', 'cuecas', 'bermudas', 'jeans', 'calça', 'short', 'cueca'],
  Conjuntos: ['conjuntos', 'moletons', 'tracksuits', 'kits', 'conjunto'],
  Calçados: ['calçados', 'tênis', 'sapatos', 'botas', 'sandálias', 'tenis'],
  Acessórios: [
    'acessórios',
    'bonés',
    'chapéus',
    'óculos',
    'cintos',
    'correntes',
    'pulseiras',
    'joias',
    'bone',
    'mochila',
    'bolsas',
  ],
  Infantil: ['infantis', 'infantil', 'crianças', 'bebês', 'kids'],
};

export function ProductGrid() {
  const { products, loading, error } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState('Mais vendidos');

  const filteredProducts =
    selectedCategory === 'Mais vendidos'
      ? (products ?? [])
          .filter((p) => p && !p.is_promotion)
          .sort((a, b) => (b?.sales_count || 0) - (a?.sales_count || 0))
      : (products ?? []).filter((p) => {
          if (!p) return false;
          const productCategory = p.category?.toLowerCase() || '';
          const mappedCategories =
            categoryMapping[selectedCategory as keyof typeof categoryMapping] || [];
          return mappedCategories.some((cat) => productCategory.includes(cat));
        });

  if (loading) {
    return (
      <section id="produtos" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-14">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
              <span className="text-primary">Nosso</span> Catálogo
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Carregando produtos...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="produtos" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-14">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
              <span className="text-primary">Nosso</span> Catálogo
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Erro ao carregar produtos: {error}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="produtos" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-14">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="text-primary">Nosso</span> Catálogo
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Confira as peças disponíveis e chama no WhatsApp pra garantir a sua
          </p>
        </div>

        {/* Filtro por categoria */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full ${
                selectedCategory === cat
                  ? 'bg-primary text-primary-foreground'
                  : 'border-border hover:border-primary hover:text-primary'
              }`}
            >
              {cat}
            </Button>
          ))}
        </div>

        {/* Grid de produtos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={{
                id: String(product.id),
                name: product.name,
                price: product.price,
                stock: Number((product as any).stock || 0),
                originalPrice: product.original_price,
                image_url: product.image_url,
                imagens:
                  product.product_images && product.product_images.length > 0
                    ? product.product_images
                    : [
                        {
                          image_url: product.image_url,
                          alt_text: product.name,
                          display_order: 0,
                        },
                      ],
                product_variants:
                  product.product_variants && Array.isArray(product.product_variants)
                    ? product.product_variants.map((v: any, idx: number) => ({
                        ...v,
                        id: v.id || `${product.id}-${idx}`,
                        stock: v.stock || 0,
                        price: v.price || product.price,
                      }))
                    : [],
              }}
            />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nenhum produto encontrado nesta categoria.</p>
          </div>
        )}
      </div>
    </section>
  );
}
