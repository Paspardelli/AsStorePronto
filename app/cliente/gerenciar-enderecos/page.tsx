'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChevronLeft, Trash2, Plus } from 'lucide-react';

interface AddressFormData {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  postal_code: string;
  label?: string;
  is_default?: boolean;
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
  label: string;
  is_default: boolean;
}

const STATES = [
  'AC',
  'AL',
  'AP',
  'AM',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MT',
  'MS',
  'MG',
  'PA',
  'PB',
  'PR',
  'PE',
  'PI',
  'RJ',
  'RN',
  'RS',
  'RO',
  'RR',
  'SC',
  'SP',
  'SE',
  'TO',
];

const ADDRESS_LABELS = ['Residencial', 'Comercial', 'Outro'];

function ManageAddressesPageContent() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<AddressFormData>();

  const [isListingMode, setIsListingMode] = useState(true);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Proteger a página com autenticação
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Carregar endereços
  useEffect(() => {
    if (user) {
      loadAddresses();

      // Check if need to show form
      const editId = searchParams.get('edit');
      const isNew = searchParams.get('novo');
      if (editId || isNew) {
        setIsListingMode(false);
        if (editId) {
          setEditingId(parseInt(editId));
        }
      }
    }
  }, [user, searchParams]);

  const loadAddresses = async () => {
    try {
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;

      const response = await fetch('/api/addresses', {
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
        },
      });
      if (response.ok) {
        const data = await response.json();
        setAddresses(data.addresses || []);
      }
    } catch (error) {
      console.error('Erro ao carregar endereços:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao carregar endereços',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingData(false);
    }
  };

  const loadAddressForEdit = (id: number) => {
    const address = addresses.find((a) => a.id === id);
    if (address) {
      reset({
        street: address.street,
        number: address.number,
        complement: address.complement || '',
        neighborhood: address.neighborhood,
        city: address.city,
        state: address.state,
        postal_code: address.postal_code,
        label: address.label,
        is_default: address.is_default,
      });
    }
  };

  const onSubmit = async (data: AddressFormData) => {
    setIsLoading(true);
    try {
      const method = editingId ? 'PATCH' : 'POST';
      const body = editingId ? { address_id: editingId, ...data } : data;

      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;

      const response = await fetch('/api/addresses', {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        toast({
          title: 'Sucesso',
          description: editingId
            ? 'Endereço atualizado com sucesso!'
            : 'Endereço criado com sucesso!',
        });
        reset();
        setEditingId(null);
        setIsListingMode(true);
        loadAddresses();
      } else {
        const error = await response.json();
        toast({
          title: 'Erro',
          description: error.error || 'Erro ao salvar endereço',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Erro ao salvar endereço:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao salvar endereço',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    setIsLoading(true);
    try {
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;

      const response = await fetch(`/api/addresses?id=${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
        },
      });

      if (response.ok) {
        toast({
          title: 'Sucesso',
          description: 'Endereço deletado com sucesso!',
        });
        setDeleteConfirmId(null);
        loadAddresses();
      } else {
        const error = await response.json();
        toast({
          title: 'Erro',
          description: error.error || 'Erro ao deletar endereço',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Erro ao deletar endereço:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao deletar endereço',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditStart = (id: number) => {
    setEditingId(id);
    setIsListingMode(false);
    loadAddressForEdit(id);
  };

  const handleCancel = () => {
    reset();
    setEditingId(null);
    setIsListingMode(true);
  };

  if (authLoading || isLoadingData) {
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
        <div className="max-w-4xl mx-auto px-4 py-8 mt-32 mb-20">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/cliente"
              className="inline-flex items-center text-primary hover:underline mb-4"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Voltar
            </Link>
            <h1 className="text-3xl font-bold">Gerenciar Endereços</h1>
          </div>

          {isListingMode ? (
            <>
              {/* Lista de endereços */}
              {addresses.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground mb-4">Você não tem endereços salvos</p>
                    <Button
                      onClick={() => setIsListingMode(false)}
                      className="flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Adicionar Endereço
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {addresses.map((address) => (
                      <Card key={address.id}>
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="font-semibold">{address.label}</p>
                              {address.is_default && (
                                <span className="text-xs bg-green-100 text-green-800 rounded-full px-2 py-1 inline-block mt-1">
                                  Endereço Padrão
                                </span>
                              )}
                            </div>
                            {deleteConfirmId === address.id ? (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleDelete(address.id)}
                                  disabled={isLoading}
                                >
                                  Confirmar
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setDeleteConfirmId(null)}
                                  disabled={isLoading}
                                >
                                  Cancelar
                                </Button>
                              </div>
                            ) : (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEditStart(address.id)}
                                >
                                  Editar
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setDeleteConfirmId(address.id)}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </div>
                            )}
                          </div>

                          <p className="text-sm font-medium mb-1">
                            {address.street}, {address.number}
                            {address.complement && ` - ${address.complement}`}
                          </p>
                          <p className="text-sm text-muted-foreground">{address.neighborhood}</p>
                          <p className="text-sm text-muted-foreground">
                            {address.city}, {address.state} - CEP: {address.postal_code}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <Button
                    onClick={() => setIsListingMode(false)}
                    className="w-full flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Adicionar Novo Endereço
                  </Button>
                </>
              )}
            </>
          ) : (
            /* Formulário de endereço */
            <Card>
              <CardHeader>
                <CardTitle>{editingId ? 'Editar Endereço' : 'Novo Endereço'}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {/* Tipo de Endereço */}
                  <div className="space-y-2">
                    <Label htmlFor="label">Tipo de Endereço</Label>
                    <select
                      id="label"
                      defaultValue="Residencial"
                      {...register('label')}
                      className="w-full px-3 py-2 border rounded-md bg-background"
                    >
                      {ADDRESS_LABELS.map((label) => (
                        <option key={label} value={label}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Rua */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="street">Rua</Label>
                      <Input
                        id="street"
                        placeholder="Rua..."
                        {...register('street', {
                          required: 'Rua é obrigatória',
                        })}
                      />
                      {errors.street && (
                        <p className="text-sm text-destructive">{errors.street.message}</p>
                      )}
                    </div>

                    {/* Número */}
                    <div className="space-y-2">
                      <Label htmlFor="number">Número</Label>
                      <Input
                        id="number"
                        placeholder="Número"
                        {...register('number', {
                          required: 'Número é obrigatório',
                        })}
                      />
                      {errors.number && (
                        <p className="text-sm text-destructive">{errors.number.message}</p>
                      )}
                    </div>
                  </div>

                  {/* Complemento */}
                  <div className="space-y-2">
                    <Label htmlFor="complement">Complemento</Label>
                    <Input
                      id="complement"
                      placeholder="Apto, sala, lote, etc."
                      {...register('complement')}
                    />
                  </div>

                  {/* Bairro, Cidade, Estado */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="neighborhood">Bairro</Label>
                      <Input
                        id="neighborhood"
                        placeholder="Bairro"
                        {...register('neighborhood', {
                          required: 'Bairro é obrigatório',
                        })}
                      />
                      {errors.neighborhood && (
                        <p className="text-sm text-destructive">{errors.neighborhood.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="city">Cidade</Label>
                      <Input
                        id="city"
                        placeholder="Cidade"
                        {...register('city', {
                          required: 'Cidade é obrigatória',
                        })}
                      />
                      {errors.city && (
                        <p className="text-sm text-destructive">{errors.city.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="state">Estado</Label>
                      <select
                        id="state"
                        {...register('state', {
                          required: 'Estado é obrigatório',
                        })}
                        className="w-full px-3 py-2 border rounded-md bg-background"
                      >
                        <option value="">Selecione...</option>
                        {STATES.map((state) => (
                          <option key={state} value={state}>
                            {state}
                          </option>
                        ))}
                      </select>
                      {errors.state && (
                        <p className="text-sm text-destructive">{errors.state.message}</p>
                      )}
                    </div>
                  </div>

                  {/* CEP */}
                  <div className="space-y-2">
                    <Label htmlFor="postal_code">CEP</Label>
                    <Input
                      id="postal_code"
                      placeholder="00000-000"
                      {...register('postal_code', {
                        required: 'CEP é obrigatório',
                      })}
                    />
                    {errors.postal_code && (
                      <p className="text-sm text-destructive">{errors.postal_code.message}</p>
                    )}
                  </div>

                  {/* Endereço padrão */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        {...register('is_default')}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <span className="text-sm">Usar como endereço padrão</span>
                    </label>
                  </div>

                  {/* Botões */}
                  <div className="flex gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      disabled={isLoading}
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={isLoading} className="flex-1">
                      {isLoading ? 'Salvando...' : 'Salvar Endereço'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function ManageAddressesPage() {
  return (
    <Suspense
      fallback={
        <>
          <Header />
          <main className="min-h-screen bg-background pt-40">
            <div className="flex justify-center items-center h-96">
              <div className="text-muted-foreground">Carregando...</div>
            </div>
          </main>
          <Footer />
        </>
      }
    >
      <ManageAddressesPageContent />
    </Suspense>
  );
}
