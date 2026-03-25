'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const bannerImages = [
  {
    src: '/images/hero-banner.jpg',
    alt: 'Coleção de Verão - Roupas Femininas',
    title: 'Nova Coleção de Verão',
    subtitle: 'Descubra as últimas tendências da moda',
  },
  {
    src: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=600&fit=crop',
    alt: 'Acessórios Modernos',
    title: 'Acessórios Exclusivos',
    subtitle: 'Complete seu look com estilo',
  },
  {
    src: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200&h=600&fit=crop',
    alt: 'Promoções Especiais',
    title: 'Até 50% OFF',
    subtitle: 'Aproveite nossas ofertas imperdíveis',
  },
  {
    src: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=600&fit=crop',
    alt: 'Moda Sustentável',
    title: 'Moda Sustentável',
    subtitle: 'Elegância que cuida do planeta',
  },
];

export function AnimatedBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex === bannerImages.length - 1 ? 0 : prevIndex + 1));
    }, 5000); // Muda a cada 5 segundos

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPaused]);

  const goToPrevious = () => {
    setCurrentIndex(currentIndex === 0 ? bannerImages.length - 1 : currentIndex - 1);
  };

  const goToNext = () => {
    setCurrentIndex(currentIndex === bannerImages.length - 1 ? 0 : currentIndex + 1);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  return (
    <div
      className="relative w-full h-96 md:h-125 lg:h-150 overflow-hidden rounded-lg"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Imagens do banner */}
      <div
        className="flex transition-transform duration-700 ease-in-out h-full"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {bannerImages.map((image, index) => (
          <div key={index} className="w-full h-full shrink-0 relative">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              className="object-cover"
              priority={index === 0}
            />
            {/* Overlay escuro para melhor legibilidade do texto */}
            <div className="absolute inset-0 bg-black/40" />
            {/* Conteúdo do banner */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white px-4 max-w-2xl">
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4 drop-shadow-lg">
                  {image.title}
                </h1>
                <p className="text-lg md:text-xl lg:text-2xl drop-shadow-md">{image.subtitle}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Botões de navegação */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white border-0 h-12 w-12"
        onClick={goToPrevious}
        aria-label="Imagem anterior"
      >
        <ChevronLeft className="h-6 w-6" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white border-0 h-12 w-12"
        onClick={goToNext}
        aria-label="Próxima imagem"
      >
        <ChevronRight className="h-6 w-6" />
      </Button>

      {/* Indicadores */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
        {bannerImages.map((_, index) => (
          <button
            key={index}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentIndex ? 'bg-white scale-125' : 'bg-white/50 hover:bg-white/75'
            }`}
            onClick={() => goToSlide(index)}
            aria-label={`Ir para imagem ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
