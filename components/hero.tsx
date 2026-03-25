import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowDown, Sparkles } from 'lucide-react';
import { CONTACT_CONFIG } from '@/lib/config';

export function Hero() {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <Image
        src="/images/hero-banner.jpg"
        alt="AsStore Background"
        fill
        className="object-cover"
        priority
      />

      {/* Dark Overlay for better text readability */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-linear-to-t from-background via-transparent to-transparent" />

      {/* Gold Line Accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-transparent via-primary to-transparent" />

      <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="flex items-center justify-center gap-2 mb-6">
          <Sparkles className="h-4 w-4 text-primary" />
          <p className="text-sm uppercase tracking-[0.3em] text-primary font-medium">
            Streetwear do Bairro
          </p>
          <Sparkles className="h-4 w-4 text-primary" />
        </div>

        <h1 className="font-serif text-5xl sm:text-6xl lg:text-8xl font-bold mb-6 text-balance">
          <span className="text-primary">As</span>
          <span className="text-foreground">Store</span>
        </h1>

        <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto text-pretty">
          Estilo que veste. Tênis, bonés, camisetas e conjuntos com a qualidade que você merece.
          Confira o catálogo e chama no Zap.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            asChild
            size="lg"
            className="text-base px-8 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Link href="#produtos">Ver Catálogo</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="text-base px-8 border-primary/50 text-primary hover:bg-primary/10"
          >
            <a
              href={`https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(CONTACT_CONFIG.whatsappMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Chama no WhatsApp
            </a>
          </Button>
        </div>

        <div className="mt-20 animate-bounce">
          <Link href="#produtos" aria-label="Ver produtos">
            <ArrowDown className="h-6 w-6 mx-auto text-primary" />
          </Link>
        </div>
      </div>
    </section>
  );
}
