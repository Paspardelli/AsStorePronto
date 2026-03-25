import { NextResponse } from 'next/server';
import { supabase, supabaseAdmin } from '@/lib/supabase';

// Função para remover acentos
function removeAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q');
  const category = searchParams.get('category');
  const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

  // Se não há query e não há categoria, retorna vazio
  if ((!query || query.trim() === '') && (!category || category.trim() === '')) {
    return NextResponse.json([]);
  }

  try {
    // Buscar produtos
    const client = supabaseAdmin || supabase;
    let request = client.from('products').select('*');

    // Filtrar por categoria se fornecida
    if (category && category.trim() !== '') {
      request = request.eq('category', category);
    }

    const { data, error } = await request.limit(100);

    if (error) {
      throw error;
    }

    if (!Array.isArray(data)) {
      return NextResponse.json([]);
    }

    // Se há query, filtrar localmente removendo acentos
    if (query && query.trim() !== '') {
      const normalizedQuery = removeAccents(query);
      const filtered = (data || [])
        .filter((product: any) => {
          const normalizedName = removeAccents(product.name);
          const normalizedCategory = removeAccents(product.category || '');
          const normalizedDescription = removeAccents(product.description || '');

          return (
            normalizedName.includes(normalizedQuery) ||
            normalizedCategory.includes(normalizedQuery) ||
            normalizedDescription.includes(normalizedQuery)
          );
        })
        .slice(0, limit);

      return NextResponse.json(filtered);
    }

    // Se não há query, apenas retorna a categoria (até limit)
    return NextResponse.json((data || []).slice(0, limit));
  } catch (error: any) {
    console.error('Erro na busca:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
