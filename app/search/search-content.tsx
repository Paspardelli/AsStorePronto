'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { SearchProductCard } from '@/components/search-product-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search as SearchIcon, Loader2 } from 'lucide-react';

type Product = {
  id: string;
  name: string;
  price: number;
  image_url: string;
  category?: string;
  description?: string;
  promotion_discount?: number;
};

export default function SearchPageContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || '';

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);

  // Buscar produtos quando query ou categoria mudar
  useEffect(() => {
    if (!query.trim() && !category) {
      setResults([]);
      return;
    }

    async function searchProducts() {
      setLoading(true);
      try {
        const url = new URL(`/api/search`, window.location.origin);
        if (query.trim()) {
          url.searchParams.append('q', query);
        }
        if (category) {
          url.searchParams.append('category', category);
        }

        const res = await fetch(url.toString());
        if (!res.ok) {
          throw new Error(`API returned ${res.status}`);
        }
        const data = await res.json();

        if (Array.isArray(data)) {
          setResults(data);
        } else {
          setResults([]);
        }
      } catch (error) {
        console.error('Erro na busca:', error);
      } finally {
        setLoading(false);
      }
    }

    const delay = setTimeout(searchProducts, 300);
    return () => clearTimeout(delay);
  }, [query, category]);

  // Carregar categorias (você pode carregar de uma rota de API ou database)
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch('/api/categories');
        const data = await res.json();

        if (Array.isArray(data)) {
          setCategories(data);
        }
      } catch (error) {
        console.error('Erro ao carregar categorias:', error);
      }
    }

    loadCategories();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // A busca já é feita pelo useEffect
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-12">
          {/* Título */}
          <div className="mb-12">
            <h1 className="text-4xl font-bold mb-2">Buscar Produtos</h1>
            <p className="text-muted-foreground">
              {results.length > 0
                ? `${results.length} produto${results.length !== 1 ? 's' : ''} encontrado${results.length !== 1 ? 's' : ''}`
                : query || category
                  ? 'Nenhum produto encontrado'
                  : 'Digite para buscar ou selecione uma categoria'}
            </p>
          </div>

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Filtros Sidebar */}
            <div className="lg:col-span-1">
              <div className="space-y-8">
                {/* Busca */}
                <div>
                  <h3 className="font-semibold mb-3">Buscar</h3>
                  <form onSubmit={handleSearch}>
                    <div className="relative">
                      <Input
                        type="text"
                        placeholder="Nome do produto..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="pl-10"
                      />
                      <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    </div>
                  </form>
                </div>

                {/* Categorias */}
                <div>
                  <h3 className="font-semibold mb-3">Categorias</h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => setCategory('')}
                      className={`block text-sm w-full text-left px-3 py-2 rounded transition-colors ${
                        !category ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                      }`}
                    >
                      Todas as categorias
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`block text-sm w-full text-left px-3 py-2 rounded transition-colors ${
                          category === cat ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Faixa de Preço (Exemplo) */}
                <div>
                  <h3 className="font-semibold mb-3">Preço</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="price" defaultChecked />
                      <span className="text-sm">Qualquer preço</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="price" />
                      <span className="text-sm">Até R$ 50</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="price" />
                      <span className="text-sm">R$ 50 - R$ 200</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="price" />
                      <span className="text-sm">Acima de R$ 200</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Resultados */}
            <div className="lg:col-span-3">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">Buscando produtos...</p>
                </div>
              ) : results.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {results.map((product) => (
                    <SearchProductCard
                      key={product.id}
                      id={product.id}
                      nome={product.name}
                      preco={product.price}
                      imagem_url={product.image_url}
                      categoria={product.category}
                      discount={product.promotion_discount}
                    />
                  ))}
                </div>
              ) : query ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-lg flex items-center justify-center">
                    <SearchIcon className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h2 className="text-2xl font-semibold mb-2">Nenhum produto encontrado</h2>
                  <p className="text-muted-foreground mb-4">
                    Tente usar outras palavras-chave ou explore nossas categorias
                  </p>
                  <Button variant="outline" onClick={() => setQuery('')}>
                    Limpar busca
                  </Button>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-lg flex items-center justify-center">
                    <SearchIcon className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h2 className="text-2xl font-semibold mb-2">Comece a buscar</h2>
                  <p className="text-muted-foreground">
                    Digite o nome do produto que procura acima
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
