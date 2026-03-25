// WhatsApp Business Number (sem caracteres especiais)
export const WHATSAPP_NUMBER = '5519993293422'; // Substitua pelo seu número

// Gerar ID de pedido único
const generateOrderId = () => {
  return `PD-${Date.now().toString().slice(-8)}`;
};

// Mensagem profissional para WhatsApp
export const getWhatsAppMessage = (products: any[], userEmail?: string) => {
  if (!products || products.length === 0) {
    return 'Olá! Gostaria de fazer uma compra.';
  }

  const orderId = generateOrderId();
  const timestamp = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const items = products
    .map((p) => {
      const color = p.color ? `Cor: ${p.color}` : '';
      const size = p.size ? `Tam: ${p.size}` : '';
      const subtotal = (p.price * (p.quantity || 1)).toFixed(2).replace('.', ',');

      const variant =
        color && size ? `(${color} | ${size})` : color ? `(${color})` : size ? `(${size})` : '';

      return `• ${p.name} ${variant}\n  Preço: R$ ${p.price.toFixed(2).replace('.', ',')} | Qtd: ${p.quantity || 1} | Subtotal: R$ ${subtotal}`;
    })
    .join('\n\n');

  const subtotal = products.reduce((sum, p) => sum + p.price * (p.quantity || 1), 0);

  const shipping = subtotal > 100 ? 0 : 15;
  const total = subtotal + shipping;

  const userInfo = userEmail ? `\n📧 *Email:* ${userEmail}` : '';

  return `*🛒 NOVO PEDIDO - ASSTORE*

*ID do Pedido:* ${orderId}
*Data/Hora:* ${timestamp}${userInfo}

*📝 ITENS DO PEDIDO:*
${items}

*💰 RESUMO FINANCEIRO:*
Subtotal: R$ ${subtotal.toFixed(2).replace('.', ',')}
Frete: ${shipping === 0 ? 'Grátis (compra acima de R$ 100)' : `R$ ${shipping.toFixed(2).replace('.', ',')}`}

*TOTAL: R$ ${total.toFixed(2).replace('.', ',')}*

Poderia confirmar a disponibilidade e processar este pedido?`;
};

// Link WhatsApp
export const getWhatsAppLink = (message: string) => {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};
