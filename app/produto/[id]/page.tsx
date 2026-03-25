'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Share2, Heart, Truck, Shield, ShoppingCart, Check } from 'lucide-react';
import { WHATSAPP_NUMBER } from '@/lib/constants';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';

interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
  description: string;
  category: string;
  is_promotion: boolean;
  original_price?: number;
  sales_count: number;
}

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const id = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [colors, setColors] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [totalStock, setTotalStock] = useState(0);

  // Mapeamento de cores para valores hex
  const colorMap: Record<string, string> = {
    Preto: '#000000',
    Branco: '#ffffff',
    Vermelho: '#ef4444',
    Azul: '#3b82f6',
    Verde: '#22c55e',
    Amarelo: '#eab308',
    Rosa: '#ec4899',
    Cinza: '#6b7280',
    Marrom: '#92400e',
    Bege: '#f5f5dc',
  };
  useEffect(() => {
    const fetchProduct = async () => {
      // Buscar produto via API
      const response = await fetch('/api/products');
      if (!response.ok) {
        router.push('/not-found');
        return;
      }

      const products = await response.json();
      const product = Array.isArray(products) ? products.find((p: any) => p && p.id === id) : null;

      if (!product) {
        router.push('/not-found');
        return;
      }

      setProduct(product);

      // Check if in favorites
      if (user) {
        try {
          const session = await supabase.auth.getSession();
          const token = session.data.session?.access_token;
          if (token) {
            const response = await fetch('/api/favorites', {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            });
            if (response.ok) {
              const data = await response.json();
              setIsFavorite(data.favorites?.some((f: any) => f.id === id) || false);
            }
          }
        } catch (error) {
          console.error('Erro ao carregar favoritos:', error);
        }
      }

      // Buscar variantes do produto
      try {
        const response = await fetch(`/api/products/${id}/variants`);
        if (response.ok) {
          const variantsData = await response.json();

          setColors(variantsData.colors ?? []);
          setSizes(variantsData.sizes ?? []);
          setTotalStock(Number(variantsData.totalStock ?? 0));
        }
      } catch (error) {
        console.error('Erro ao carregar variantes:', error);
      }

      setLoading(false);
    };

    if (id) {
      fetchProduct();
    }
  }, [id, router]);

  if (loading) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-background pt-40">
          <div className="flex justify-center items-center h-96">
            <div className="text-muted-foreground">Carregando...</div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-background pt-40">
          <div className="flex justify-center items-center h-96">
            <div className="text-muted-foreground">Produto não encontrado</div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Calcular desconto se houver
  const originalPrice =
    product.original_price && product.original_price > 0 ? product.original_price : product.price;
  const discount =
    product.is_promotion && product.original_price && product.original_price > product.price
      ? ((product.original_price - product.price) / product.original_price) * 100
      : 0;
  const discountedPrice = product.price;

  const toggleFavorite = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    try {
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;

      if (!token) {
        router.push('/login');
        return;
      }

      if (isFavorite) {
        // Remover favorito
        const response = await fetch(`/api/favorites?product_id=${product.id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          setIsFavorite(false);
        } else {
          console.error('Erro ao remover favorito');
        }
      } else {
        // Adicionar favorito
        const response = await fetch('/api/favorites', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ product_id: product.id }),
        });

        if (response.ok) {
          setIsFavorite(true);
        } else {
          console.error('Erro ao adicionar favorito');
        }
      }
    } catch (error) {
      console.error('Erro ao gerenciar favorito:', error);
    }
  };

  const addToCart = () => {
    if (!user) {
      router.push('/login');
      return;
    }

    if (!selectedColor || !selectedSize) return;

    const saved = localStorage.getItem('cart');
    let cart = [];

    if (saved) {
      try {
        cart = JSON.parse(saved);
      } catch (error) {
        console.error('Erro ao carregar carrinho:', error);
      }
    }

    const cartItemKey = `${product.id}-${selectedColor}-${selectedSize}`;
    const existingItem = cart.find((item: any) => item.cartItemKey === cartItemKey);

    if (existingItem) {
      existingItem.quantity = (existingItem.quantity || 1) + 1;
    } else {
      cart.push({
        id: product.id,
        cartItemKey,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        category: product.category,
        color: selectedColor,
        size: selectedSize,
        quantity: 1,
      });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    setAddedToCart(true);

    setTimeout(() => setAddedToCart(false), 2000);
  };

  const buyOnWhatsApp = () => {
    if (!selectedColor || !selectedSize) return;

    const message = `Olá! Gostaria de comprar:\n\n• ${product.name}\n• Cor: ${selectedColor}\n• Tamanho: ${selectedSize}\n• Preço: R$ ${product.price.toFixed(2).replace('.', ',')}\n\nPosso finalizar meu pedido?`;
    const link = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(link, '_blank');
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-8 mt-32">
          {/* Breadcrumb */}
          <div className="mb-8 text-sm text-muted-foreground">
            <a href="/" className="hover:text-foreground">
              Início
            </a>
            {product.category && (
              <>
                <span className="mx-2">/</span>
                <a href={`/search?category=${product.category}`} className="hover:text-foreground">
                  {product.category}
                </a>
              </>
            )}
            <span className="mx-2">/</span>
            <span>{product.name}</span>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            {/* Imagem do Produto */}
            <div className="flex flex-col gap-4">
              <div className="relative w-full bg-muted rounded-lg overflow-hidden">
                {product.image_url && (
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    width={600}
                    height={800}
                    className="w-full h-auto object-contain"
                    priority
                  />
                )}
              </div>
            </div>

            {/* Informações do Produto */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {product.category || 'Sem categoria'}
                  </p>
                  <h1 className="text-4xl font-bold leading-tight">{product.name}</h1>
                </div>
                <button
                  onClick={toggleFavorite}
                  className="p-2 hover:bg-muted rounded-full transition"
                  title={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                >
                  <Heart
                    className="w-6 h-6"
                    fill={isFavorite ? 'currentColor' : 'none'}
                    color={isFavorite ? 'red' : 'currentColor'}
                  />
                </button>
              </div>

              {/* Avaliação */}
              <div className="flex items-center gap-2 mb-6">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <span key={i}>★</span>
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  ({product.sales_count || 0} vendas)
                </span>
              </div>

              {/* Preço */}
              <div className="mb-8 pb-8 border-b">
                <div className="flex items-baseline gap-3 mb-2">
                  {discount > 0 && originalPrice && discountedPrice ? (
                    <>
                      <span className="text-4xl font-bold text-primary">
                        R$ {Number(discountedPrice).toFixed(2).replace('.', ',')}
                      </span>
                      <span className="text-lg text-muted-foreground line-through">
                        R$ {Number(originalPrice).toFixed(2).replace('.', ',')}
                      </span>
                      <span className="bg-red-500 text-white px-3 py-1 rounded text-sm font-semibold">
                        -{Math.round(discount)}%
                      </span>
                    </>
                  ) : (
                    <span className="text-4xl font-bold text-primary">
                      R${' '}
                      {originalPrice ? Number(originalPrice).toFixed(2).replace('.', ',') : '0,00'}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {totalStock > 0 ? (
                    <span className="text-green-600 font-semibold">
                      ✓ Em estoque ({totalStock})
                    </span>
                  ) : (
                    <span className="text-red-600">Fora de estoque</span>
                  )}
                </p>
              </div>

              {/* Descrição */}
              {product.description && (
                <div className="mb-8 pb-8 border-b">
                  <h3 className="text-lg font-semibold mb-3">Descrição</h3>
                  <p className="text-muted-foreground leading-relaxed">{product.description}</p>
                </div>
              )}

              {/* Variantes */}
              {colors.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-sm font-semibold mb-3">
                    Cores disponíveis <span className="text-red-500">*</span>
                  </h3>
                  <div className="flex gap-3 flex-wrap">
                    {colors.map((color: any) => (
                      <button
                        key={String(color)}
                        onClick={() => setSelectedColor(String(color))}
                        className={`w-10 h-10 rounded-full border-4 transition-all ${
                          selectedColor === String(color)
                            ? 'border-primary shadow-lg scale-110'
                            : 'border-gray-300 hover:border-primary'
                        }`}
                        style={{ backgroundColor: colorMap[String(color)] || '#ccc' }}
                        title={String(color)}
                        aria-label={`Cor: ${color}`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Tamanhos */}
              {sizes.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-sm font-semibold mb-3">
                    Tamanhos disponíveis <span className="text-red-500">*</span>
                  </h3>
                  <div className="flex gap-2 flex-wrap">
                    {sizes.map((size: any) => (
                      <button
                        key={String(size)}
                        onClick={() => setSelectedSize(String(size))}
                        className={`px-4 py-2 border rounded font-semibold transition-all ${
                          selectedSize === String(size)
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'border-gray-300 hover:border-primary'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Validação */}
              {(selectedColor === null || selectedSize === null) && (
                <div className="mb-6 p-4 border-l-4 border-red-500 bg-red-50">
                  <p className="text-sm text-red-700 font-semibold">
                    ⚠️ Escolha a cor e o tamanho para continuar
                  </p>
                </div>
              )}

              {/* Botões de Ação */}
              <div className="space-y-3 mb-8">
                <Button
                  size="lg"
                  onClick={addToCart}
                  className="w-full"
                  disabled={totalStock <= 0 || !selectedColor || !selectedSize}
                  variant={addedToCart ? 'default' : 'default'}
                >
                  {addedToCart ? (
                    <>
                      <Check className="w-5 h-5 mr-2" />
                      Adicionado ao Carrinho ✓
                    </>
                  ) : !selectedColor || !selectedSize ? (
                    <>Escolha cor e tamanho</>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      {totalStock > 0 ? 'Adicionar ao Carrinho' : 'Fora de Estoque'}
                    </>
                  )}
                </Button>
                <Button
                  size="lg"
                  onClick={buyOnWhatsApp}
                  className="w-full bg-green-600 hover:bg-green-700"
                  disabled={!selectedColor || !selectedSize}
                >
                  Comprar no WhatsApp
                </Button>
              </div>

              {/* Benefícios */}
              <div className="space-y-3 pt-8 border-t">
                <div className="flex gap-3">
                  <Truck className="w-5 h-5 text-primary shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-sm">Frete Grátis</p>
                    <p className="text-xs text-muted-foreground">Em compras acima de R$ 100</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Shield className="w-5 h-5 text-primary shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-sm">Garantia de Qualidade</p>
                    <p className="text-xs text-muted-foreground">Produto original com garantia</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
