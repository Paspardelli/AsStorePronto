'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/product-card';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';

interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
  category: string;
  description?: string;
  is_promotion?: boolean;
  original_price?: number;
  sales_count?: number;
  product_variants: any[];
  imagens: any[];
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  // Proteger a página com autenticação
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchFavorites = async () => {
      if (!user) return;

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
            setFavorites(data.favorites || []);
          }
        }
      } catch (error) {
        console.error('Erro ao carregar favoritos:', error);
        setFavorites([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [user]);

  const removeFavorite = (id: string) => {
    const updated = favorites.filter((item) => item.id !== id);
    setFavorites(updated);
    if (user) {
      localStorage.setItem('favorites', JSON.stringify(updated));
    }
  };

  const clearFavorites = () => {
    if (window.confirm('Deseja limpar todos os favoritos?')) {
      setFavorites([]);
      if (user) {
        localStorage.setItem('favorites', JSON.stringify([]));
      }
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
        <div className="max-w-6xl mx-auto px-4 py-8 mt-32">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/search"
              className="inline-flex items-center text-primary hover:underline mb-4"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Voltar para Busca
            </Link>
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <Heart className="w-8 h-8 fill-red-500 text-red-500" />
                Meus Favoritos
              </h1>
              {favorites.length > 0 && (
                <Button
                  variant="outline"
                  onClick={clearFavorites}
                  className="text-destructive hover:text-destructive"
                >
                  Limpar Favoritos
                </Button>
              )}
            </div>
          </div>

          {favorites.length === 0 ? (
            <div className="text-center py-20">
              <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <div className="text-muted-foreground mb-4 text-lg">
                Você ainda não adicionou nenhum favorito
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                Clique no ❤️ nos produtos para adicioná-los à sua lista de favoritos
              </p>
              <Link href="/search">
                <Button>Explorar Produtos</Button>
              </Link>
            </div>
          ) : (
            <>
              <p className="text-muted-foreground mb-6">
                {favorites.length} produto{favorites.length !== 1 ? 's' : ''} em seus favoritos
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {favorites.map((product) => (
                  <div key={product.id} className="relative">
                    <ProductCard product={product} />
                    <button
                      onClick={() => removeFavorite(product.id)}
                      className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg z-10 transition"
                      title="Remover dos favoritos"
                    >
                      <Heart className="w-4 h-4 fill-white" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
