'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChevronLeft, Package, MapPin, User, LogOut, Plus } from 'lucide-react';

interface Order {
  id: number;
  order_number: string;
  total_amount: number;
  shipping_amount: number;
  status: string;
  created_at: string;
}

interface OrderItem {
  product_name: string;
  price: number;
  quantity: number;
  color?: string;
  size?: string;
  total: number;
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

interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  phone?: string;
  avatar_url?: string;
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendente',
  confirmed: 'Confirmado',
  processing: 'Processando',
  shipped: 'Enviado',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-purple-100 text-purple-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function ClientPage() {
  const { user, loading: authLoading, signOut } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Proteger a página com autenticação
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Buscar dados do usuário
  useEffect(() => {
    if (user) {
      loadProfile();
      loadOrders();
      loadAddresses();
    }
  }, [user]);

  const loadProfile = async () => {
    try {
      const response = await fetch('/api/profile');
      if (response.ok) {
        const data = await response.json();
        setProfile(data.profile);
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error);
    }
  };

  const loadOrders = async () => {
    try {
      const response = await fetch('/api/orders');
      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
      }
    } catch (error) {
      console.error('Erro ao carregar pedidos:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao carregar pedidos',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadAddresses = async () => {
    try {
      const response = await fetch('/api/addresses');
      if (response.ok) {
        const data = await response.json();
        setAddresses(data.addresses || []);
      }
    } catch (error) {
      console.error('Erro ao carregar endereços:', error);
    }
  };

  const handleSelectOrder = async (order: Order) => {
    setSelectedOrder(order);
    // Como não temos as ordem_items na resposta anterior,
    // vamos buscar os detalhes do pedido
    try {
      const response = await fetch(`/api/checkout?order_id=${order.id}`);
      if (response.ok) {
        const data = await response.json();
        setOrderItems(data.order?.order_items || []);
      }
    } catch (error) {
      console.error('Erro ao carregar itens do pedido:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      router.push('/');
      toast({
        title: 'Sucesso',
        description: 'Logout realizado com sucesso',
      });
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao fazer logout',
        variant: 'destructive',
      });
    }
  };

  if (authLoading || loading) {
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

  if (!user) {
    return null;
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-4 py-8 mt-32 mb-20">
          {/* Header */}
          <div className="mb-8">
            <Link href="/" className="inline-flex items-center text-primary hover:underline mb-4">
              <ChevronLeft className="w-4 h-4 mr-2" />
              Voltar para Loja
            </Link>

            <div className="flex justify-between items-center">
              <h1 className="text-4xl font-bold">Minha Conta</h1>
              <Button
                variant="destructive"
                onClick={handleLogout}
                className="flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sair
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="perfil" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="perfil" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Perfil
              </TabsTrigger>
              <TabsTrigger value="pedidos" className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                Pedidos ({orders.length})
              </TabsTrigger>
              <TabsTrigger value="enderecos" className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Endereços
              </TabsTrigger>
            </TabsList>

            {/* Tab: Perfil */}
            <TabsContent value="perfil" className="mt-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Informações do perfil */}
                <Card>
                  <CardHeader>
                    <CardTitle>Informações Pessoais</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Email</label>
                      <p className="mt-2 text-lg">{profile?.email}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        Nome Completo
                      </label>
                      <p className="mt-2 text-lg">{profile?.full_name || 'Não informado'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Telefone</label>
                      <p className="mt-2 text-lg">{profile?.phone || 'Não informado'}</p>
                    </div>
                    <Link href="/cliente/editar-perfil">
                      <Button className="w-full">Editar Perfil</Button>
                    </Link>
                  </CardContent>
                </Card>

                {/* Resumo de atividade */}
                <Card>
                  <CardHeader>
                    <CardTitle>Resumo da Conta</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center pb-3 border-b">
                        <span className="text-muted-foreground">Total de Pedidos</span>
                        <span className="text-2xl font-bold">{orders.length}</span>
                      </div>
                      <div className="flex justify-between items-center pb-3 border-b">
                        <span className="text-muted-foreground">Endereços Salvos</span>
                        <span className="text-2xl font-bold">{addresses.length}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Membro desde</span>
                        <span className="text-sm">Bem-vindo!</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Tab: Pedidos */}
            <TabsContent value="pedidos" className="mt-8">
              {orders.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">Você não há pedidos ainda</p>
                    <Link href="/search">
                      <Button>Fazer uma Compra</Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <Card
                      key={order.id}
                      className="cursor-pointer hover:shadow-md transition"
                      onClick={() => handleSelectOrder(order)}
                    >
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="font-semibold text-lg">Pedido #{order.order_number}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(order.created_at).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLORS[order.status]}`}
                          >
                            {STATUS_LABELS[order.status]}
                          </span>
                        </div>

                        {selectedOrder?.id === order.id && orderItems.length > 0 && (
                          <div className="mt-4 pt-4 border-t space-y-2">
                            {orderItems.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-sm">
                                <span>{item.product_name}</span>
                                <span>
                                  {item.quantity}x R$ {item.price.toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex justify-between items-center mt-4 pt-4 border-t">
                          <span className="font-semibold">Total:</span>
                          <span className="text-lg font-bold">
                            R$ {(order.total_amount + order.shipping_amount).toFixed(2)}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Tab: Endereços */}
            <TabsContent value="enderecos" className="mt-8">
              {addresses.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <MapPin className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">Você não tem endereços salvos</p>
                    <Link href="/cliente/gerenciar-enderecos">
                      <Button className="flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        Adicionar Endereço
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {addresses.map((address) => (
                    <Card key={address.id}>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-2">
                          <p className="font-semibold">{address.label}</p>
                          {address.is_default && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                              Padrão
                            </span>
                          )}
                        </div>
                        <p className="text-sm mb-2">
                          {address.street}, {address.number}
                          {address.complement && `, ${address.complement}`}
                        </p>
                        <p className="text-sm text-muted-foreground mb-4">
                          {address.neighborhood} - {address.city}, {address.state}
                          <br />
                          CEP: {address.postal_code}
                        </p>
                        <div className="flex gap-2">
                          <Link
                            href={`/cliente/gerenciar-enderecos?edit=${address.id}`}
                            className="flex-1"
                          >
                            <Button variant="outline" className="w-full">
                              Editar
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  <Link href="/cliente/gerenciar-enderecos?novo=true" className="block">
                    <Button className="w-full flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Adicionar Novo Endereço
                    </Button>
                  </Link>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </>
  );
}
