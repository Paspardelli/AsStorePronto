import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/favorites - Listar favoritos do usuário
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Buscar favoritos com dados do produto
    const { data: favorites, error } = await supabase
      .from('user_favorites')
      .select(
        `
        id,
        product_id,
        created_at,
        products!inner (
          id,
          name,
          price,
          image_url,
          category,
          description,
          is_promotion,
          original_price,
          sales_count,
          product_variants,
          imagens
        )
      `
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar favoritos:', error);
      return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
    }

    // Formatar resposta
    const formattedFavorites =
      favorites?.map((fav) => ({
        id: fav.product_id,
        name: (fav.products as any)?.name,
        price: (fav.products as any)?.price,
        image_url: (fav.products as any)?.image_url,
        category: (fav.products as any)?.category,
        description: (fav.products as any)?.description,
        is_promotion: (fav.products as any)?.is_promotion,
        original_price: (fav.products as any)?.original_price,
        sales_count: (fav.products as any)?.sales_count,
        product_variants: (fav.products as any)?.product_variants,
        imagens: (fav.products as any)?.imagens,
        favorited_at: fav.created_at,
      })) || [];

    return NextResponse.json({ favorites: formattedFavorites });
  } catch (error) {
    console.error('Erro na API de favoritos:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// POST /api/favorites - Adicionar favorito
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { product_id } = body;

    if (!product_id) {
      return NextResponse.json({ error: 'product_id é obrigatório' }, { status: 400 });
    }

    // Verificar se o produto existe
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id')
      .eq('id', product_id)
      .single();

    if (productError || !product) {
      return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 });
    }

    // Adicionar favorito (usando upsert para evitar duplicatas)
    const { data, error } = await supabase
      .from('user_favorites')
      .upsert(
        {
          user_id: user.id,
          product_id: product_id,
        },
        {
          onConflict: 'user_id,product_id',
        }
      )
      .select();

    if (error) {
      console.error('Erro ao adicionar favorito:', error);
      return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
    }

    return NextResponse.json({ success: true, favorite: data[0] });
  } catch (error) {
    console.error('Erro na API de favoritos:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// DELETE /api/favorites - Remover favorito
export async function DELETE(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const product_id = searchParams.get('product_id');

    if (!product_id) {
      return NextResponse.json({ error: 'product_id é obrigatório' }, { status: 400 });
    }

    // Remover favorito
    const { error } = await supabase
      .from('user_favorites')
      .delete()
      .eq('user_id', user.id)
      .eq('product_id', product_id);

    if (error) {
      console.error('Erro ao remover favorito:', error);
      return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro na API de favoritos:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
