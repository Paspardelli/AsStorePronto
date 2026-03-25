'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useState } from 'react';

type SearchProductCardProps = {
  id: string;
  nome: string;
  preco: number;
  imagem_url: string;
  categoria?: string;
  discount?: number;
};

export function SearchProductCard({
  id,
  nome,
  preco,
  imagem_url,
  categoria,
  discount,
}: SearchProductCardProps) {
  const [isFavorited, setIsFavorited] = useState(false);
  const discountedPrice = discount ? preco * (1 - discount / 100) : preco;

  return (
    <Link href={`/produto/${id}`}>
      <div className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col bg-background">
        {/* Imagem */}
        <div className="relative w-full h-48 bg-muted">
          {imagem_url && <Image src={imagem_url} alt={nome} fill className="object-cover" />}
          {discount && (
            <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold">
              -{discount}%
            </div>
          )}
          <button
            onClick={(e) => {
              e.preventDefault();
              setIsFavorited(!isFavorited);
            }}
            className="absolute top-2 left-2 p-2 bg-white/80 hover:bg-white rounded-full transition-colors"
            title={isFavorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          >
            <Heart
              className="w-4 h-4"
              fill={isFavorited ? 'currentColor' : 'none'}
              color={isFavorited ? 'red' : 'currentColor'}
            />
          </button>
        </div>

        {/* Informações */}
        <div className="p-3 flex-1 flex flex-col justify-between">
          {categoria && <p className="text-xs text-muted-foreground mb-1">{categoria}</p>}

          <div>
            <h3 className="font-semibold text-sm line-clamp-2 mb-2">{nome}</h3>
          </div>

          {/* Preço */}
          <div className="flex items-baseline gap-2">
            {discount ? (
              <>
                <span className="text-lg font-bold text-primary">
                  R$ {discountedPrice.toFixed(2).replace('.', ',')}
                </span>
                <span className="text-xs text-muted-foreground line-through">
                  R$ {preco.toFixed(2).replace('.', ',')}
                </span>
              </>
            ) : (
              <span className="text-lg font-bold text-primary">
                R$ {preco.toFixed(2).replace('.', ',')}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
