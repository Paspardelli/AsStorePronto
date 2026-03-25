import { supabase } from './supabase';

export async function getProducts() {
  try {
    const { data, error } = await supabase.from('products').select(`
        id,
        name,
        price,
        image_url,
        category,
        product_variants (
          id,
          size,
          color,
          stock
        )
      `);

    if (error) {
      console.error('Erro ao buscar produtos:', error);
      return [];
    }

    if (!data) {
      return [];
    }

    return data.map((p: any) => ({
      id: p?.id,
      nome: p?.name,
      preco: Number(p?.price || 0),
      imagem_url: p?.image_url,
      categoria: p?.category || 'Mais vendidos',
      variants: p?.product_variants || [],
    }));
  } catch (err) {
    console.error('Erro em getProducts:', err);
    return [];
  }
}
