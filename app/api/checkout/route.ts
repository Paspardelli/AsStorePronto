import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, supabase } from '@/lib/supabase';
import { CONTACT_CONFIG } from '@/lib/config';

export async function POST(request: NextRequest) {
  try {
    // Obter sessão do usuário
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session?.user) {
      return NextResponse.json({ error: 'Usuário não autenticado' }, { status: 401 });
    }

    const userId = session.user.id;
    const { order_id } = await request.json();

    if (!order_id) {
      return NextResponse.json({ error: 'ID do pedido é obrigatório' }, { status: 400 });
    }

    const client = supabaseAdmin || supabase;

    // Buscar pedido completo com itens
    const { data: order, error: orderError } = await client
      .from('orders')
      .select(
        `
        *,
        order_items (
          product_name,
          price,
          quantity,
          color,
          size,
          total
        ),
        user_addresses (
          street,
          number,
          complement,
          neighborhood,
          city,
          state,
          postal_code
        )
      `
      )
      .eq('id', order_id)
      .eq('user_id', userId)
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 });
    }

    // Buscar dados do usuário
    const { data: profile } = await client
      .from('user_profiles')
      .select('full_name, phone')
      .eq('id', userId)
      .single();

    // Formatar mensagem do pedido para WhatsApp
    let message = `🛍️ *NOVO PEDIDO - AsStore*\n\n`;
    message += `📋 *Número do Pedido:* ${order.order_number}\n\n`;

    // Dados do cliente
    message += `👤 *Cliente:*\n`;
    message += `• Nome: ${profile?.full_name || session.user.email}\n`;
    message += `• Email: ${session.user.email}\n`;
    if (profile?.phone) {
      message += `• Telefone: ${profile.phone}\n`;
    }
    message += `\n`;

    // Itens do pedido
    message += `📦 *Itens do Pedido:*\n`;
    for (const item of order.order_items || []) {
      message += `• ${item.product_name}`;
      if (item.color) message += ` - Cor: ${item.color}`;
      if (item.size) message += ` - Tamanho: ${item.size}`;
      message += `\n  Qtd: ${item.quantity} x R$ ${item.price.toFixed(2)} = R$ ${item.total.toFixed(2)}\n`;
    }
    message += `\n`;

    // Dados do pedido
    message += `💰 *Valores:*\n`;
    message += `• Subtotal: R$ ${order.total_amount.toFixed(2)}\n`;
    if (order.shipping_amount > 0) {
      message += `• Frete: R$ ${order.shipping_amount.toFixed(2)}\n`;
    }
    message += `• *TOTAL: R$ ${(order.total_amount + (order.shipping_amount || 0)).toFixed(2)}*\n\n`;

    // Endereço de entrega
    if (order.user_addresses) {
      const addr = order.user_addresses;
      message += `📍 *Endereço de Entrega:*\n`;
      message += `${addr.street}, ${addr.number}`;
      if (addr.complement) message += `, ${addr.complement}`;
      message += `\n${addr.neighborhood} - ${addr.city}, ${addr.state}\n`;
      message += `CEP: ${addr.postal_code}\n\n`;
    }

    // Observações
    if (order.notes) {
      message += `📝 *Observações:*\n${order.notes}\n\n`;
    }

    message += `✅ *Status:* Aguardando confirmação\n\n`;
    message += `Responda com a FORMA DE PAGAMENTO 💳💰\n`;
    message += `Aceitamos PIX, Dinheiro e Crédito`;

    // Atualizar pedido com timestamp de envio para WhatsApp
    const { error: updateError } = await client
      .from('orders')
      .update({
        whatsapp_sent_at: new Date(),
        status: 'confirmed',
      })
      .eq('id', order_id);

    if (updateError) {
      console.warn('Aviso ao atualizar pedido:', updateError);
    }

    // Gerar link do WhatsApp
    const whatsappLink = `https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;

    return NextResponse.json({
      success: true,
      message: 'Pedido preparado para WhatsApp',
      whatsapp_link: whatsappLink,
      order_number: order.order_number,
      total: order.total_amount + (order.shipping_amount || 0),
    });
  } catch (error) {
    console.error('Erro ao processar pedido para WhatsApp:', error);
    return NextResponse.json({ error: 'Erro ao processar pedido para WhatsApp' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    // Obter sessão do usuário
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session?.user) {
      return NextResponse.json({ error: 'Usuário não autenticado' }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('order_id');

    if (!orderId) {
      return NextResponse.json({ error: 'ID do pedido é obrigatório' }, { status: 400 });
    }

    const client = supabaseAdmin || supabase;

    // Buscar dados do pedido
    const { data: order, error: orderError } = await client
      .from('orders')
      .select(
        `
        *,
        order_items (
          product_name,
          price,
          quantity,
          color,
          size,
          total
        )
      `
      )
      .eq('id', orderId)
      .eq('user_id', userId)
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      order: order,
    });
  } catch (error) {
    console.error('Erro ao processar solicitação:', error);
    return NextResponse.json({ error: 'Erro ao processar solicitação' }, { status: 500 });
  }
}
