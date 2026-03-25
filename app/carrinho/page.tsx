'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, Trash2, Plus, Minus, MapPin, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface CartItem {
  id: string;
  cartItemKey: string;
  name: string;
  price: number;
  image_url: string;
  quantity: number;
  category: string;
  color?: string;
  size?: string;
}

interface Address {
  id: number;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  postal_code: string;
  is_default: boolean;
  label: string;
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [showAddressDialog, setShowAddressDialog] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  // Proteger a página com autenticação
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const saved = localStorage.getItem('cart');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setCartItems(Array.isArray(parsed) ? parsed : []);
      } catch (error) {
        console.error('Erro ao carregar carrinho:', error);
        setCartItems([]);
      }
    }
    setLoading(false);
  }, []);

  // Carregar endereços
  useEffect(() => {
    if (user) {
      loadAddresses();
    }
  }, [user]);

  const loadAddresses = async () => {
    try {
      const response = await fetch('/api/addresses');
      if (response.ok) {
        const data = await response.json();
        const addrs = data.addresses || [];
        setAddresses(addrs);
        // Selecionar endereço padrão
        const defaultAddr = addrs.find((a: Address) => a.is_default);
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr.id);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar endereços:', error);
    }
  };

  const saveCart = (items: CartItem[]) => {
    localStorage.setItem('cart', JSON.stringify(items));
    setCartItems(items);
  };

  const updateQuantity = (cartItemKey: string, quantity: number) => {
    if (quantity < 1) {
      return;
    }

    const updated = cartItems.map((item) =>
      item.cartItemKey === cartItemKey ? { ...item, quantity } : item
    );

    saveCart(updated);
  };

  const removeItem = (cartItemKey: string) => {
    const updated = cartItems.filter((item) => item.cartItemKey !== cartItemKey);
    saveCart(updated);
  };

  const clearCart = () => {
    if (window.confirm('Deseja limpar o carrinho?')) {
      saveCart([]);
    }
  };

  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const shippingPrice = totalPrice > 100 ? 0 : 15;
  const finalTotal = totalPrice + shippingPrice;

  const handleCheckout = async () => {
    if (!selectedAddressId) {
      toast({
        title: 'Erro',
        description: 'Por favor, selecione um endereço de entrega ou adicione um novo',
        variant: 'destructive',
      });
      setShowAddressDialog(true);
      return;
    }

    setIsCheckingOut(true);
    try {
      // Criar pedido
      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: cartItems.map((item) => ({
            product_id: item.id,
            product_name: item.name,
            price: item.price,
            quantity: item.quantity,
            color: item.color,
            size: item.size,
          })),
          total_amount: totalPrice,
          shipping_amount: shippingPrice,
          shipping_address_id: selectedAddressId,
        }),
      });

      if (!orderResponse.ok) {
        const error = await orderResponse.json();
        throw new Error(error.error || 'Erro ao criar pedido');
      }

      const orderData = await orderResponse.json();
      const orderId = orderData.order_id;

      // Preparar pedido para WhatsApp
      const whatsappResponse = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: orderId,
        }),
      });

      if (!whatsappResponse.ok) {
        throw new Error('Erro ao preparar pedido para WhatsApp');
      }

      const whatsappData = await whatsappResponse.json();

      // Limpar carrinho
      saveCart([]);

      toast({
        title: 'Sucesso',
        description: `Pedido #${whatsappData.order_number} criado! Abrindo WhatsApp...`,
      });

      // Redirecionar para WhatsApp
      if (whatsappData.whatsapp_link) {
        window.open(whatsappData.whatsapp_link, '_blank');
      }

      // Redirecionar para cliente depois de um tempo
      setTimeout(() => {
        router.push('/cliente');
      }, 2000);
    } catch (error) {
      console.error('Erro ao fazer checkout:', error);
      toast({
        title: 'Erro',
        description: error instanceof Error ? error.message : 'Erro ao fazer checkout',
        variant: 'destructive',
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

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

  return (
    <>
      <Header />

      <main className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-4 py-8 mt-32 mb-20">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/search"
              className="inline-flex items-center text-primary hover:underline mb-4"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Continuar Comprando
            </Link>

            <h1 className="text-3xl font-bold">Carrinho de Compras</h1>
          </div>

          {cartItems.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-muted-foreground mb-4">Seu carrinho está vazio</div>
              <Link href="/search">
                <Button>Descobrir Produtos</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2">
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.cartItemKey}
                      className="flex gap-4 p-4 border rounded-lg hover:shadow-md transition"
                    >
                      {/* Image */}
                      <Link href={`/produto/${item.id}`} className="shrink-0">
                        <div className="relative w-24 h-24 bg-muted rounded-md overflow-hidden">
                          {item.image_url ? (
                            <Image
                              src={item.image_url}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                              Sem imagem
                            </div>
                          )}
                        </div>
                      </Link>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <Link href={`/produto/${item.id}`} className="hover:underline">
                          <h3 className="font-semibold truncate">{item.name}</h3>
                        </Link>

                        <p className="text-sm text-muted-foreground">{item.category}</p>

                        {(item.color || item.size) && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.color && `Cor: ${item.color}`}
                            {item.color && item.size && ' • '}
                            {item.size && `Tamanho: ${item.size}`}
                          </p>
                        )}

                        <p className="text-lg font-bold text-primary mt-2">
                          R$ {item.price.toFixed(2).replace('.', ',')}
                        </p>
                      </div>

                      {/* Quantity */}
                      <div className="flex flex-col items-center gap-2">
                        <div className="flex items-center border rounded-md">
                          <button
                            onClick={() => updateQuantity(item.cartItemKey, item.quantity - 1)}
                            disabled={item.quantity === 1}
                            className="p-1 hover:bg-muted transition disabled:opacity-40"
                          >
                            <Minus className="w-4 h-4" />
                          </button>

                          <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>

                          <button
                            onClick={() => updateQuantity(item.cartItemKey, item.quantity + 1)}
                            className="p-1 hover:bg-muted transition"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-sm font-semibold">
                          R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                        </p>
                      </div>

                      {/* Delete */}
                      <button
                        onClick={() => removeItem(item.cartItemKey)}
                        className="p-2 hover:bg-destructive/10 text-destructive rounded-md transition"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary and Checkout */}
              <div className="lg:col-span-1">
                <div className="p-6 border rounded-lg sticky top-32 bg-muted/50 space-y-6">
                  <h2 className="text-xl font-bold">Resumo</h2>

                  {/* Endereço */}
                  <div className="space-y-2 pb-4 border-b">
                    <p className="text-sm font-medium flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Endereço de Entrega
                    </p>
                    {addresses.length > 0 ? (
                      <>
                        <select
                          value={selectedAddressId || ''}
                          onChange={(e) => setSelectedAddressId(parseInt(e.target.value) || null)}
                          className="w-full p-2 text-sm border rounded-md bg-background"
                        >
                          <option value="">Selecionar endereço...</option>
                          {addresses.map((addr) => (
                            <option key={addr.id} value={addr.id}>
                              {addr.label} - {addr.street}
                            </option>
                          ))}
                        </select>
                        <Link href="/cliente/gerenciar-enderecos">
                          <button className="text-xs text-primary hover:underline">
                            Gerenciar endereços
                          </button>
                        </Link>
                      </>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-sm text-red-600 font-medium">
                          Nenhum endereço cadastrado
                        </p>
                        <Link href="/cliente/gerenciar-enderecos">
                          <Button size="sm" variant="outline" className="w-full text-xs">
                            Adicionar Endereço
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* Preços */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>
                        Subtotal ({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})
                      </span>
                      <span>R$ {totalPrice.toFixed(2).replace('.', ',')}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span>
                        Frete
                        {shippingPrice === 0 && (
                          <span className="ml-2 text-green-600 font-semibold">GRÁTIS ✓</span>
                        )}
                      </span>
                      <span>R$ {shippingPrice.toFixed(2).replace('.', ',')}</span>
                    </div>

                    {shippingPrice > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Frete grátis em compras acima de R$ 100,00
                      </p>
                    )}
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between font-bold text-lg mb-6">
                      <span>Total</span>
                      <span>R$ {finalTotal.toFixed(2).replace('.', ',')}</span>
                    </div>

                    <div className="space-y-2">
                      <Button
                        onClick={handleCheckout}
                        disabled={isCheckingOut || !selectedAddressId}
                        className="w-full bg-green-600 hover:bg-green-700 text-white"
                        size="lg"
                      >
                        {isCheckingOut ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Finalizando...
                          </>
                        ) : (
                          'Finalizar Compra 🛒'
                        )}
                      </Button>

                      <Button variant="outline" onClick={clearCart} className="w-full" size="sm">
                        Limpar Carrinho
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />

      {/* Dialog para adicionar endereço */}
      <Dialog open={showAddressDialog} onOpenChange={setShowAddressDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nenhum endereço cadastrado</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Você precisa adicionar um endereço de entrega antes de finalizar a compra.
            </p>
            <Link href="/cliente/gerenciar-enderecos?novo=true">
              <Button className="w-full">Adicionar Endereço</Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
