'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { CONTACT_CONFIG } from '@/lib/config';

type Variant = {
  id: string;
  color: string;
  size: string;
  stock: number;
  price: number;
};

type ProductImage = {
  image_url: string;
  alt_text: string | null;
  display_order: number;
};

type Product = {
  id: string;
  name: string;
  price: number;
  image_url: string;
  stock?: number;
  product_variants: Variant[];
  imagens?: ProductImage[];
  product_images?: ProductImage[];
  originalPrice?: number;
};

type Props = {
  product: Product;
};

export function ProductCard({ product }: Props) {
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const variantStock = (product.product_variants || []).reduce(
    (sum, v) => sum + (v?.stock || 0),
    0
  );

  const totalStock =
    product.product_variants && product.product_variants.length > 0
      ? variantStock
      : (product.stock ?? 0);

  const isOutOfStock = totalStock <= 0;

  // cores com estoque
  const colors = [
    ...new Set(
      (product.product_variants || [])
        .filter((v) => v && v.stock > 0) // apenas com estoque
        .map((v) => v.color)
        .filter(Boolean)
    ),
  ];

  // tamanhos com estoque
  const sizes = [
    ...new Set(
      (product.product_variants || [])
        .filter((v) => v && v.stock > 0) // apenas com estoque
        .map((v) => v.size)
        .filter(Boolean)
    ),
  ];

  // Mapeamento de cores para valores hex
  const colorMap: { [key: string]: string } = {
    Preto: '#000000',
    Branco: '#FFFFFF',
    Vermelho: '#FF0000',
    Azul: '#0000FF',
    Verde: '#00AA00',
    Amarelo: '#FFFF00',
    Cinza: '#808080',
    Roxo: '#800080',
    Rosa: '#FFC0CB',
    Laranja: '#FF8C00',
    Marrom: '#A52A2A',
    Bege: '#F5DEB3',
    Cáqui: '#9ACD32',
    Turquesa: '#40E0D0',
    Ouro: '#FFD700',
    Prata: '#C0C0C0',
    Coral: '#FF7F50',
    Khaki: '#F0E68C',
    Teal: '#008080',
    Índigo: '#4B0082',
  };

  const getColorValue = (colorName: string): string => {
    return colorMap[colorName] || '#CCCCCC';
  };

  // Verificar se há variantes
  const hasVariants = (product.product_variants || []).length > 0;

  // filtrar tamanhos disponíveis pela cor selecionada (apenas com estoque)
  const availableSizes = selectedColor
    ? (product.product_variants || [])
        .filter((v) => v && v.color === selectedColor && v.stock > 0) // filtrar por estoque também
        .map((v) => v.size)
        .filter(Boolean)
    : sizes;

  // variante selecionada
  const selectedVariant = (product.product_variants || []).find(
    (v) => v.color === selectedColor && v.size === selectedSize
  );

  // Todas as imagens do produto (principal + adicionais)
  const allImages = [
    { image_url: product.image_url, alt_text: product.name, display_order: 0 },
    ...(product.product_images || product.imagens || [])
      .filter((img) => img && img.image_url)
      .sort((a, b) => (a?.display_order || 0) - (b?.display_order || 0)),
  ].filter((img) => img && img.image_url);

  return (
    <div className="border rounded-xl p-4 shadow-sm bg-card flex flex-col h-full">
      {/* CARROSSEL DE IMAGENS */}
      <Link
        href={`/produto/${product.id}`}
        className="cursor-pointer hover:opacity-80 transition-opacity"
      >
        <div className="relative">
          <Carousel className="w-full" opts={{ watchDrag: false }}>
            <CarouselContent>
              {allImages.map((image, index) => (
                <CarouselItem key={index}>
                  <div className="relative aspect-3/4 w-full overflow-hidden rounded-lg bg-gray-100">
                    <Image
                      src={image.image_url || '/placeholder.png'}
                      alt={image.alt_text || product.name}
                      fill
                      className="object-cover"
                      priority={index === 0}
                    />
                    {/* Badge com número da imagem */}
                    {allImages.length > 1 && (
                      <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        {index + 1}/{allImages.length}
                      </div>
                    )}
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            {allImages.length > 1 && (
              <>
                <CarouselPrevious className="left-2 bg-white/90 hover:bg-white border-2 border-primary/20 hover:border-primary/40" />
                <CarouselNext className="right-2 bg-white/90 hover:bg-white border-2 border-primary/20 hover:border-primary/40" />
              </>
            )}
          </Carousel>

          {/* Indicadores de imagens - Pontos coloridos */}
          {allImages.length > 1 && (
            <div className="flex justify-center gap-2 mt-3">
              {allImages.map((_, index) => (
                <div
                  key={index}
                  className="h-2 w-2 rounded-full bg-primary/40 hover:bg-primary/70 transition-colors"
                />
              ))}
            </div>
          )}
        </div>
      </Link>

      {/* CONTEÚDO PRINCIPAL - flex-grow para ocupar espaço disponível */}
      <div className="grow flex flex-col">
        {/* NOME */}
        <Link href={`/produto/${product.id}`} className="hover:text-primary transition-colors">
          <h2 className="mt-3 text-lg font-semibold hover:underline">{product.name}</h2>
        </Link>

        {/* PREÇO DINÂMICO */}
        <div className="mt-1">
          {product.originalPrice && product.originalPrice > product.price ? (
            <div className="flex items-center gap-2">
              <p className="text-sm text-muted-foreground line-through">
                R$ {product.originalPrice.toFixed(2).replace('.', ',')}
              </p>
              <p className="text-lg font-bold text-primary">
                R$ {(selectedVariant?.price || product.price).toFixed(2).replace('.', ',')}
              </p>
            </div>
          ) : (
            <p className="text-lg font-bold text-primary">
              R$ {(selectedVariant?.price || product.price).toFixed(2).replace('.', ',')}
            </p>
          )}
        </div>

        {isOutOfStock && <p className="text-sm text-red-600 font-semibold mt-2">Fora de estoque</p>}

        {/* CORES */}
        {hasVariants && colors.length > 0 && (
          <div className="mt-3">
            <p className="text-sm mb-2">Cores:</p>
            <div className="flex gap-3 flex-wrap">
              {colors.map((color) => {
                // Verificar se tem estoque para esta cor
                const colorHasStock = (product.product_variants || []).some(
                  (v) => v && v.color === color && v.stock > 0
                );

                return (
                  <button
                    key={color}
                    onClick={() => {
                      if (colorHasStock) {
                        setSelectedColor(color);
                        setSelectedSize(null); // reset tamanho
                      }
                    }}
                    disabled={!colorHasStock}
                    className={`group relative ${!colorHasStock ? 'opacity-40 cursor-not-allowed' : ''}`}
                    title={color}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg transition-all border-2 ${
                        selectedColor === color
                          ? 'border-primary scale-110 shadow-lg'
                          : 'border-border hover:border-primary/50'
                      }`}
                      style={{
                        backgroundColor: getColorValue(color),
                        borderColor:
                          selectedColor === color ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                      }}
                    />
                    <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border">
                      {color}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAMANHOS */}
        {hasVariants && selectedColor && (
          <div className="mt-3">
            <p className="text-sm mb-1">Tamanhos:</p>
            <div className="flex gap-2 flex-wrap">
              {availableSizes.map((size) => {
                // Verificar estoque exato para esta combinação cor+tamanho
                const variantWithStock = (product.product_variants || []).find(
                  (v) => v && v.color === selectedColor && v.size === size && v.stock > 0
                );
                const isAvailable = !!variantWithStock;

                return (
                  <button
                    key={size}
                    disabled={!isAvailable}
                    onClick={() => isAvailable && setSelectedSize(size)}
                    className={`px-2 py-1 border rounded transition-colors ${
                      selectedSize === size
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background hover:bg-accent border-border'
                    } ${!isAvailable ? 'opacity-30 cursor-not-allowed' : ''}`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* AVISO */}
        {hasVariants && colors.length > 0 && !selectedVariant && (
          <p className="text-xs text-red-500 mt-2">Selecione cor e tamanho</p>
        )}

        {/* ESTOQUE */}
        {selectedVariant && (
          <p className="text-xs text-gray-500 mt-1">Estoque: {selectedVariant.stock}</p>
        )}
      </div>

      {/* BOTÃO - sempre no final */}
      <button
        disabled={isOutOfStock || (hasVariants ? !selectedVariant : false)}
        className={`w-full mt-4 py-2 rounded font-semibold flex items-center justify-center gap-2 ${
          isOutOfStock
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : hasVariants
              ? selectedVariant
                ? 'bg-green-500 hover:bg-green-600 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-green-500 hover:bg-green-600 text-white'
        }`}
        onClick={() => {
          if (isOutOfStock) return;

          if (hasVariants) {
            if (!selectedVariant) return;

            const message = `Olá! Gostaria de adquirir o produto:\n\n*${product.name}*\n• Cor: ${selectedColor}\n• Tamanho: ${selectedSize}\n• Preço: R$ ${selectedVariant.price.toFixed(2).replace('.', ',')}\n\nPoderia me informar sobre disponibilidade e formas de pagamento?\nObrigado!`;

            window.open(
              `https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`
            );
          } else {
            const message = `Olá! Gostaria de adquirir o produto:\n\n*${product.name}*\n• Preço: R$ ${product.price.toFixed(2).replace('.', ',')}\n\nPoderia me informar sobre disponibilidade e formas de pagamento?\nObrigado!`;

            window.open(
              `https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`
            );
          }
        }}
      >
        {isOutOfStock ? (
          <>
            <Lock className="h-4 w-4" />
            <span>Fora de estoque</span>
          </>
        ) : !hasVariants ? (
          <span>Quero esse!</span>
        ) : !selectedVariant ? (
          <>
            <Lock className="h-4 w-4" />
            <span>Selecione cor e tamanho</span>
          </>
        ) : (
          'Quero esse!'
        )}
      </button>
    </div>
  );
}
