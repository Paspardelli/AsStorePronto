import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, supabase } from '@/lib/supabase';

interface CreateOrderRequest {
  items: Array<{
    product_id: string;
    product_name: string;
    price: number;
    quantity: number;
    color?: string;
    size?: string;
  }>;
  shipping_address_id?: number;
  total_amount: number;
  shipping_amount: number;
  notes?: string;
}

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
    const requestData: CreateOrderRequest = await request.json();

    // Validação básica
    if (!requestData.items || requestData.items.length === 0) {
      return NextResponse.json({ error: 'Pedido deve ter pelo menos um item' }, { status: 400 });
    }

    if (!requestData.total_amount || requestData.total_amount <= 0) {
      return NextResponse.json({ error: 'Valor total inválido' }, { status: 400 });
    }

    const client = supabaseAdmin || supabase;

    // Criar pedido
    const { data: orderData, error: orderError } = await client
      .from('orders')
      .insert({
        user_id: userId,
        total_amount: requestData.total_amount,
        shipping_amount: requestData.shipping_amount || 0,
        status: 'pending',
        payment_method: 'whatsapp',
        shipping_address_id: requestData.shipping_address_id,
        notes: requestData.notes,
      })
      .select()
      .single();

    if (orderError || !orderData) {
      console.error('Erro ao criar pedido:', orderError);
      return NextResponse.json(
        { error: 'Erro ao criar pedido', details: orderError?.message },
        { status: 500 }
      );
    }

    // Inserir itens do pedido
    const orderItemsData = requestData.items.map((item) => ({
      order_id: orderData.id,
      product_id: item.product_id,
      product_name: item.product_name,
      price: item.price,
      quantity: item.quantity,
      color: item.color,
      size: item.size,
    }));

    const { error: itemsError } = await client.from('order_items').insert(orderItemsData);

    if (itemsError) {
      console.error('Erro ao criar itens do pedido:', itemsError);
      return NextResponse.json(
        { error: 'Erro ao criar itens do pedido', details: itemsError?.message },
        { status: 500 }
      );
    }

    // Atualizar estoque (usando função SQL)
    const { error: stockError } = await client.rpc('update_stock_on_order', {
      p_order_id: orderData.id,
      p_reason: 'order_placed',
    });

    if (stockError) {
      console.warn('Aviso ao atualizar estoque:', stockError);
      // Não falhar se estoque não atualizar, apenas avisar
    }

    return NextResponse.json({
      success: true,
      order_id: orderData.id,
      order_number: orderData.order_number,
      message: 'Pedido criado com sucesso! Finalize pelo WhatsApp.',
    });
  } catch (error) {
    console.error('Erro ao processar pedido:', error);
    return NextResponse.json({ error: 'Erro ao processar pedido' }, { status: 500 });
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
    const client = supabaseAdmin || supabase;

    // Buscar pedidos do usuário
    const { data: orders, error: ordersError } = await client
      .from('orders')
      .select(
        `
        *,
        order_items (
          id,
          product_id,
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
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (ordersError) {
      console.error('Erro ao buscar pedidos:', ordersError);
      return NextResponse.json(
        { error: 'Erro ao buscar pedidos', details: ordersError?.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      orders: orders || [],
    });
  } catch (error) {
    console.error('Erro ao processar solicitação:', error);
    return NextResponse.json({ error: 'Erro ao processar solicitação' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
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
    const requestData = await request.json();
    const { order_id, status, notes } = requestData;

    if (!order_id) {
      return NextResponse.json({ error: 'ID do pedido é obrigatório' }, { status: 400 });
    }

    const client = supabaseAdmin || supabase;

    // Verificar se o pedido pertence ao usuário
    const { data: order, error: orderError } = await client
      .from('orders')
      .select('id')
      .eq('id', order_id)
      .eq('user_id', userId)
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 });
    }

    // Atualizar pedido
    const updateData: any = { updated_at: new Date() };
    if (status) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;

    const { error: updateError } = await client
      .from('orders')
      .update(updateData)
      .eq('id', order_id);

    if (updateError) {
      return NextResponse.json(
        { error: 'Erro ao atualizar pedido', details: updateError?.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Pedido atualizado com sucesso',
    });
  } catch (error) {
    console.error('Erro ao processar solicitação:', error);
    return NextResponse.json({ error: 'Erro ao processar solicitação' }, { status: 500 });
  }
}
