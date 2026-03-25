'use client';

import { useState } from 'react';
import { X, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CONTACT_CONFIG } from '@/lib/config';

export function PromoBanner() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  const message = encodeURIComponent(CONTACT_CONFIG.promoMessage);
  const whatsappUrl = `https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${message}`;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 mb-20 sm:mb-0">
      <div className="bg-gradient-to-r from-primary via-primary/90 to-primary relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-32 h-32 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-40 h-40 bg-white rounded-full blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full bg-primary-foreground/20">
                <span className="text-lg">🔥</span>
              </div>
              <div>
                <p className="text-primary-foreground font-bold text-sm sm:text-base">
                  SEMANA DE OFERTAS - ATÉ 50% OFF!
                </p>
                <p className="text-primary-foreground/80 text-xs sm:text-sm">
                  Tênis, bonés e camisetas com preços imperdíveis. Corre que é por tempo limitado!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                asChild
                size="sm"
                className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 font-semibold shadow-lg"
              >
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Quero desconto!
                </a>
              </Button>

              <button
                onClick={() => setIsVisible(false)}
                className="p-1.5 rounded-full text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors"
                aria-label="Fechar banner"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
