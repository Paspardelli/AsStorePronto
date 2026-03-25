'use client';

import useSWR from 'swr';

interface Variant {
  id?: string;
  size: string;
  color: string;
  stock?: number;
  price?: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
  category: string;
  description?: string;
  product_variants: Variant[];
  product_images: ProductImage[];
  is_promotion?: boolean;
  original_price?: number;
  sales_count?: number;
}

interface ProductImage {
  image_url: string;
  alt_text: string | null;
  display_order: number;
}

// Função fetcher para SWR - usa API route
const fetcher = async () => {
  try {
    const response = await fetch('/api/products');

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      console.error('❌ Erro da API:', {
        status: response.status,
        error: errorData?.error,
        code: errorData?.code,
        hint: errorData?.hint,
      });

      // Mensagem de erro mais amigável
      if (errorData?.error?.includes('permission denied')) {
        throw new Error(
          '❌ Erro de permissão no banco: Execute migrations/fix_database_permissions.sql no Supabase'
        );
      } else if (errorData?.error?.includes('does not exist')) {
        throw new Error(
          '❌ Tabelas não configuradas: Execute migrations/fix_database_permissions.sql'
        );
      } else if (errorData?.error) {
        throw new Error(errorData.error);
      } else {
        throw new Error(`Erro HTTP ${response.status}`);
      }
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      console.warn('⚠️ Dados inválidos retornados da API');
      throw new Error('Dados inválidos retornados da API');
    }
    console.log('✅ Produtos carregados:', data.length);
    return data;
  } catch (error) {
    console.error('❌ Erro no fetcher:', error);
    throw error;
  }
};

export function useProducts() {
  const {
    data: products,
    error,
    isLoading,
    mutate,
  } = useSWR<Product[]>('/api/products', fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    dedupingInterval: 5000, // 5 segundos
  });

  return {
    products: products || [],
    loading: isLoading,
    error: error?.message || null,
    refetch: mutate,
  };
}
