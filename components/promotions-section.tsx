'use client';

import { ProductCard } from './product-card';
import { Flame } from 'lucide-react';
import { CONTACT_CONFIG } from '@/lib/config';
import { useProducts } from '@/hooks/useProducts';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

export function PromotionsSection() {
  const { products, loading, error } = useProducts();

  const promotionProducts = products?.filter((p) => p.is_promotion) ?? [];

  if (loading) {
    return (
      <section id="promocoes" className="py-16 bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-muted-foreground">Carregando promoções...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error || promotionProducts.length === 0) {
    return null; // Não mostrar seção se não houver promoções ou erro
  }

  return (
    <section id="promocoes" className="py-16 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header da seção */}
        <div className="flex flex-col items-center mb-12">
          <div className="flex items-center gap-3 mb-4">
            <Flame className="h-8 w-8 text-destructive animate-pulse" />
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
              Ofertas <span className="text-primary">Imperdíveis</span>
            </h2>
            <Flame className="h-8 w-8 text-destructive animate-pulse" />
          </div>
          <p className="text-muted-foreground text-center max-w-md">
            Aproveite os melhores preços! Estoque limitado, corre que vai acabar!
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-destructive/10 rounded-full">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive"></span>
            </span>
            <span className="text-sm font-medium text-destructive">Até 40% OFF</span>
          </div>
        </div>

        <div className="relative">
          <Carousel
            opts={{
              align: 'start',
              loop: true,
              watchDrag: false,
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-2 md:-ml-4">
              {promotionProducts.map((product) => (
                <CarouselItem
                  key={product.id}
                  className="pl-2 md:pl-4 basis-full sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
                >
                  <div className="h-full">
                    <ProductCard
                      product={{
                        id: String(product.id),
                        name: product.name,
                        price: product.price,
                        originalPrice: product.original_price,
                        image_url: product.image_url,
                        product_variants:
                          product.product_variants && Array.isArray(product.product_variants)
                            ? product.product_variants.map((v: any, idx: number) => ({
                                ...v,
                                id: v.id || `${product.id}-${idx}`,
                                stock: v.stock || 0,
                                price: v.price || product.price,
                              }))
                            : [],
                        imagens: product.product_images || [],
                      }}
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-2 bg-white/90 hover:bg-white border-2 border-primary/20 hover:border-primary/40" />
            <CarouselNext className="right-2 bg-white/90 hover:bg-white border-2 border-primary/20 hover:border-primary/40" />
          </Carousel>
        </div>
      </div>
    </section>
  );
}
