import { Header } from '@/components/header';
import { AnimatedBanner } from '@/components/animated-banner';
import { PromotionsSection } from '@/components/promotions-section';
import { ProductGrid } from '@/components/product-grid';
import { Footer } from '@/components/footer';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { PromoBanner } from '@/components/promo-banner';

export default async function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <AnimatedBanner />
      <PromotionsSection />
      <ProductGrid />
      <Footer />
      <WhatsAppButton />
      <PromoBanner />
    </main>
  );
}
