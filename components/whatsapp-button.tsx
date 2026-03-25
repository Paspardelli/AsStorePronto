'use client';

import { MessageCircle } from 'lucide-react';
import { CONTACT_CONFIG } from '@/lib/config';

export function WhatsAppButton() {
  const handleClick = () => {
    const message = encodeURIComponent(CONTACT_CONFIG.whatsappMessage);
    window.open(`https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${message}`, '_blank');
  };

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#128C7E] text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
      aria-label="Entrar em contato pelo WhatsApp"
    >
      <MessageCircle className="h-6 w-6" />
    </button>
  );
}
