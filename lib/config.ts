// Configurações centralizadas da aplicação
export const CONTACT_CONFIG = {
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '5519998073953',
  whatsappMessage: 'Olá! Gostaria de saber mais sobre os produtos da AsStore!',
  promoMessage: 'Olá! Vi uma promoção incrível na AsStore e gostaria de saber mais!',
  companyName: 'AsStore',
  currency: {
    code: 'BRL',
    symbol: 'R$',
    decimal: ',',
  },
};

export const APP_CONFIG = {
  name: 'AsStore',
  description: 'Catálogo de roupas da AsStore',
  version: '1.0.0',
  author: 'AsStore Team',
};

export const API_CONFIG = {
  timeout: 10000, // 10 segundos
  retries: 3,
  cacheTime: 5 * 60 * 1000, // 5 minutos
};
