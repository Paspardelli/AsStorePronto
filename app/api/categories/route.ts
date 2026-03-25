import { NextResponse } from 'next/server';
import { supabase, supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  try {
    const client = supabaseAdmin || supabase;
    const { data, error } = await client
      .from('products')
      .select('category', { count: 'exact' })
      .not('category', 'is', null);

    if (error || !Array.isArray(data)) {
      console.error('Erro ao buscar categorias:', error?.message);
      return NextResponse.json([], { status: 200 });
    }

    // Remover duplicatas e ordenar
    const categories = [...new Set(data.map((item: any) => item?.category).filter(Boolean))].sort();

    return NextResponse.json(categories);
  } catch (error: any) {
    console.error('Erro em categories:', error?.message);
    return NextResponse.json({ error: 'Erro ao buscar categorias' }, { status: 500 });
  }
}
