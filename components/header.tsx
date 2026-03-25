'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Menu,
  X,
  Search,
  Heart,
  ShoppingCart,
  ChevronDown,
  TrendingUp,
  User,
  LogOut,
} from 'lucide-react';
import { ThemeToggle } from './theme-toggle';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Button } from './ui/button';
import { CONTACT_CONFIG } from '@/lib/config';

type Product = {
  id: string;
  name: string;
  price: number;
  image_url: string;
};

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const router = useRouter();
  const { user, signOut, isAdmin } = useAuth();

  useEffect(() => {
    const delay = setTimeout(() => {
      if (!search.trim()) {
        setResults([]);
        return;
      }

      async function fetchProducts() {
        setLoading(true);
        try {
          const res = await fetch(`/api/search?q=${encodeURIComponent(search)}&limit=8`);
          if (res.ok) {
            const data = await res.json();
            setResults(Array.isArray(data) ? data : []);
          } else {
            setResults([]);
          }
        } catch (err) {
          console.error('Erro na busca:', err);
          setResults([]);
        } finally {
          setLoading(false);
        }
      }

      fetchProducts();
    }, 300);

    return () => clearTimeout(delay);
  }, [search]);

  useEffect(() => {
    if (user) {
      // Buscar contagem de favoritos da API
      const fetchFavoritesCount = async () => {
        try {
          const response = await fetch('/api/favorites', {
            headers: {
              Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
            },
          });
          if (response.ok) {
            const data = await response.json();
            setFavoritesCount(data.favorites?.length || 0);
          }
        } catch (error) {
          console.error('Erro ao buscar favoritos:', error);
          setFavoritesCount(0);
        }
      };
      fetchFavoritesCount();
    } else {
      setFavoritesCount(0);
    }
  }, [user]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      setSearch('');
      setResults([]);
      router.push(`/search?q=${encodeURIComponent(search)}`);
    }
  };

  const handleSelectProduct = (id: string) => {
    setSearch('');
    setResults([]);
    router.push(`/produto/${id}`);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };
  return (
    <header className="sticky top-0 z-50 bg-background border-b shadow-sm">
      {/* Barra Principal */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex h-20 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="shrink-0 flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">AS</span>
            </div>
            <span className="text-xl font-bold hidden sm:inline">
              <span className="text-primary">As</span>Store
            </span>
          </Link>

          {/* Busca */}
          <div className="relative hidden md:block flex-1 max-w-2xl">
            <form onSubmit={handleSearch}>
              <div className="flex items-center border-2 border-muted rounded-lg px-4 py-2.5 focus-within:border-primary transition-colors bg-muted/50">
                <Search className="h-5 w-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Buscar por produtos, marcas..."
                  className="w-full px-3 py-1 outline-none bg-transparent text-sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Limpar busca"
                    onClick={() => setSearch('')}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </form>

            {/* Dropdown de Resultados */}
            {search && (
              <div className="absolute top-14 left-0 right-0 bg-background border-2 border-muted rounded-lg shadow-xl z-20 max-h-96 overflow-y-auto">
                {loading ? (
                  <div className="p-6 text-center">
                    <div className="inline-block animate-spin">
                      <Search className="h-5 w-5 text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">Buscando...</p>
                  </div>
                ) : results.length > 0 ? (
                  <>
                    {results.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => handleSelectProduct(product.id)}
                        className="flex items-center gap-3 p-3 w-full hover:bg-muted text-left border-b last:border-b-0 transition-colors"
                      >
                        {product.image_url && (
                          <div className="relative w-12 h-12 shrink-0 bg-muted rounded">
                            <Image
                              src={product.image_url}
                              alt={product.name}
                              fill
                              className="object-cover rounded"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{product.name}</p>
                          <p className="text-xs text-primary font-semibold">
                            R$ {product.price.toFixed(2).replace('.', ',')}
                          </p>
                        </div>
                        <ChevronDown className="h-4 w-4 text-muted-foreground -rotate-90" />
                      </button>
                    ))}
                    <div className="border-t">
                      <button
                        onClick={handleSearch}
                        className="flex items-center justify-center gap-2 p-3 w-full hover:bg-muted text-sm font-semibold text-primary transition-colors"
                      >
                        <Search className="h-4 w-4" />
                        Ver todos os resultados
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="p-6 text-center text-sm text-muted-foreground">
                    Nenhum produto encontrado para "{search}"
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Ações Direita */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Buscar Produtos */}
            <Link
              href="/search"
              className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-sm lg:flex"
              title="Ver todos os produtos"
            >
              <TrendingUp className="h-4 w-4" />
              <span>Produtos</span>
            </Link>

            {/* Favoritos */}
            <Link
              href="/favoritos"
              className="relative p-2 rounded-lg hover:bg-muted transition-colors"
              title="Meus favoritos"
            >
              <Heart className="h-5 w-5" />
              {favoritesCount > 0 && (
                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {favoritesCount > 9 ? '9+' : favoritesCount}
                </span>
              )}
            </Link>

            {/* Carrinho */}
            <Link
              href="/carrinho"
              className="relative p-2 rounded-lg hover:bg-muted transition-colors"
              title="Meu carrinho"
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                0
              </span>
            </Link>

            {/* Admin Link - Só aparece para admins */}
            {isAdmin && (
              <button
                onClick={() => router.push('/admin')}
                className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-sm"
                title="Painel Admin"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            {/* Minha Conta - Só aparece quando logado */}
            {user && (
              <button
                onClick={() => router.push('/cliente')}
                className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-sm bg-primary/10 hover:bg-primary/20"
                title="Minha Conta"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Minha Conta</span>
              </button>
            )}

            {/* Login/Logout */}
            {user ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="flex items-center gap-1"
                title="Sair"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sair</span>
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/login')}
                className="flex items-center gap-1"
                title="Entrar"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Entrar</span>
              </Button>
            )}

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Menu Móvel */}
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              title={isMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Menu Mobile */}
        {isMenuOpen && (
          <div className="lg:hidden py-4 border-t">
            <div className="flex flex-col gap-4">
              {/* Busca Mobile */}
              <form onSubmit={handleSearch} className="md:hidden">
                <div className="flex items-center border-2 border-muted rounded-lg px-3 py-2 bg-muted/50">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Buscar..."
                    className="w-full px-2 py-1 outline-none bg-transparent text-sm"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </form>

              {/* Produtos */}
              <Link
                href="/search"
                onClick={() => setIsMenuOpen(false)}
                className="block px-4 py-2 rounded hover:bg-muted text-sm font-semibold transition-colors"
              >
                Explorar Produtos
              </Link>

              {/* Links Mobile */}
              <div className="border-t pt-4 space-y-2">
                {user && (
                  <>
                    <Link
                      href="/cliente"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 rounded hover:bg-muted text-sm font-semibold bg-primary/10"
                    >
                      <User className="h-4 w-4" />
                      Minha Conta
                    </Link>
                    <Link
                      href="/admin"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 rounded hover:bg-muted text-sm"
                    >
                      <User className="h-4 w-4" />
                      Admin
                    </Link>
                  </>
                )}
                <Link
                  href="/favoritos"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 rounded hover:bg-muted text-sm"
                >
                  <Heart className="h-4 w-4" />
                  Meus Favoritos
                </Link>
                <Link
                  href="/carrinho"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 rounded hover:bg-muted text-sm"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Meu Carrinho
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
