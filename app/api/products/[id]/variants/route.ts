import { NextResponse } from 'next/server';
import { supabase, supabaseAdmin } from '@/lib/supabase';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);

    // extrair o id da url
    const parts = url.pathname.split('/');
    const productId = parts[parts.length - 2];

    if (!productId) {
      return NextResponse.json({ error: 'ID do produto não informado' }, { status: 400 });
    }

    const client = supabaseAdmin || supabase;
    const { data: variants, error } = await client
      .from('product_variants')
      .select('id, color, size, stock')
      .eq('product_id', productId);

    if (error) {
      console.error('Erro Supabase:', error);
      return NextResponse.json({ error: 'Erro ao buscar variantes' }, { status: 500 });
    }

    const list = variants ?? [];

    const colors = [...new Set(list.map((v) => v.color).filter(Boolean))];
    const sizes = [...new Set(list.map((v) => v.size).filter(Boolean))];

    const totalStock = list.reduce((sum, v) => {
      return sum + Number(v.stock ?? 0);
    }, 0);

    return NextResponse.json({
      variants: list,
      colors,
      sizes,
      totalStock,
    });
  } catch (err) {
    console.error('Erro API variants:', err);

    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
