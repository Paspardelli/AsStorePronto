'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function MobileSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
      setQuery('');
      setIsOpen(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="md:hidden p-2 hover:bg-muted rounded-lg"
        title="Abrir busca"
      >
        <Search className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className="md:hidden fixed inset-0 bg-background/95 z-40">
      <div className="p-4 border-b flex items-center gap-2">
        <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2">
          <Input
            type="text"
            placeholder="Buscar produtos..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="flex-1"
          />
          <Button type="submit" size="sm">
            <Search className="h-4 w-4" />
          </Button>
        </form>
        <button
          onClick={() => {
            setIsOpen(false);
            setQuery('');
          }}
          className="p-2 hover:bg-muted rounded-lg"
          title="Fechar busca"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
