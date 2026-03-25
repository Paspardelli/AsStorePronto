'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Upload, X, ArrowLeft } from 'lucide-react';
import Image from 'next/image';

export const dynamic = 'force-dynamic';

interface ProductFormData {
  name: string;
  price: string;
  category: string;
  description: string;
  quantity: string;
}

interface ImageFile {
  file: File;
  preview: string;
}

export default function AdminPage() {
  const { user, loading: isAuthLoading, isAdmin } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormData>();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<ImageFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();

  if (isAuthLoading) {
    return <div className="container mx-auto py-8">Carregando...</div>;
  }

  if (!user) {
    return (
      <div className="container mx-auto py-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <p>Você precisa estar logado para acessar o painel de admin.</p>
            <Link href="/login" className="text-primary hover:underline mt-4 block">
              Ir para login
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto py-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <p className="text-red-600 font-semibold">❌ Acesso Negado</p>
            <p className="text-sm text-muted-foreground mt-2">
              Você não tem permissão para acessar o painel de admin.
            </p>
            <Link href="/" className="text-primary hover:underline mt-4 block">
              Voltar ao início
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newImages: ImageFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (file.type.startsWith('image/')) {
        const preview = URL.createObjectURL(file);
        newImages.push({ file, preview });
      }
    }

    setImages((prev) => [...prev, ...newImages].slice(0, 5));
  };

  const removeImage = (index: number) => {
    setImages((prev) => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].preview);
      newImages.splice(index, 1);
      return newImages;
    });
  };

  const uploadImages = async (): Promise<string[]> => {
    if (images.length === 0) return [];

    setIsUploading(true);

    const uploadedUrls: string[] = [];

    try {
      for (const image of images) {
        const formData = new FormData();
        formData.append('file', image.file);

        const response = await fetch('/api/uploads', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error('Erro ao fazer upload da imagem');
        }

        const data = await response.json();

        uploadedUrls.push(data.url);
      }

      return uploadedUrls;
    } finally {
      setIsUploading(false);
    }
  };

  const onSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true);

    try {
      const uploadedImages = await uploadImages();

      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.name,
          price: parseFloat(data.price),
          category: data.category,
          description: data.description || null,
          quantity: parseInt(data.quantity),
          image_url: uploadedImages[0] || null,
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao cadastrar produto');
      }

      toast({
        title: 'Sucesso',
        description: 'Produto cadastrado com sucesso!',
      });

      reset();
      setImages([]);
    } catch {
      toast({
        title: 'Erro',
        description: 'Falha ao cadastrar produto.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto py-8">
      {/* BOTÃO VOLTAR */}

      <Link href="/">
        <Button variant="outline" className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para a loja
        </Button>
      </Link>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Painel de Admin - Cadastrar Produto</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="name">Nome do Produto *</Label>

              <Input
                id="name"
                {...register('name', { required: 'Nome é obrigatório' })}
                placeholder="Digite o nome do produto"
              />

              {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
            </div>

            <div>
              <Label htmlFor="price">Preço *</Label>

              <Input
                id="price"
                type="number"
                step="0.01"
                {...register('price', { required: 'Preço é obrigatório' })}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="quantity">Quantidade em estoque *</Label>

              <Input
                id="quantity"
                type="number"
                {...register('quantity', { required: 'Quantidade é obrigatória' })}
                placeholder="0"
              />
            </div>

            {/* CATEGORIAS EM LISTA */}

            <div>
              <Label htmlFor="category">Categoria</Label>

              <select
                id="category"
                aria-label="Categoria do produto"
                title="Categoria do produto"
                {...register('category')}
                className="w-full border rounded-md p-2"
              >
                <option value="">Selecione uma categoria</option>
                <option value="camisetas">Camisetas</option>
                <option value="calcas">Calças</option>
                <option value="bermudas">Bermudas</option>
                <option value="acessorios">Acessórios</option>
                <option value="promocoes">Promoções</option>
              </select>
            </div>

            {/* IMAGENS */}

            <div className="space-y-2">
              <Label htmlFor="productImages">Fotos do Produto</Label>

              <input
                id="productImages"
                title="Selecionar imagens do produto"
                aria-label="Selecionar imagens do produto"
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageSelect}
                className="hidden"
              />

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mr-2 h-4 w-4" />
                Tirar foto ou escolher imagem
              </Button>

              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {images.map((img, index) => (
                    <div key={index} className="relative">
                      <Image
                        src={img.preview}
                        alt="Preview da imagem"
                        width={100}
                        height={100}
                        className="rounded-md object-cover"
                      />

                      <button
                        type="button"
                        aria-label="Remover imagem"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 bg-black/60 rounded-full p-1"
                      >
                        <X size={14} className="text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <Label htmlFor="description">Descrição</Label>

              <Textarea
                id="description"
                {...register('description')}
                placeholder="Digite a descrição do produto"
                rows={4}
              />
            </div>

            <Button type="submit" disabled={isSubmitting || isUploading} className="w-full">
              {isSubmitting ? 'Cadastrando...' : 'Cadastrar Produto'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
