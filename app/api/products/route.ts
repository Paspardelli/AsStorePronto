import { NextResponse } from 'next/server';
import { supabase, supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  try {
    // IMPORTANTE: Tentar usar supabaseAdmin primeiro (service role)
    // Se não estiver disponível, usar supabase anon
    let client = supabaseAdmin;

    if (!client) {
      console.warn('⚠️ supabaseAdmin não disponível, usando chave anon');
      console.warn('⚠️ IMPORTANTE: Adicione SUPABASE_SERVICE_ROLE_KEY no .env.local');
      client = supabase;
    } else {
      console.log('✅ Usando supabaseAdmin (service role)');
    }

    console.log('🔍 Iniciando fetch de produtos...');

    // Tentar query com relações aninhadas
    const { data, error } = await client
      .from('products')
      .select(
        `
        *,
        product_variants (
          id,
          color,
          size,
          stock,
          price
        ),
        product_images (
          image_url,
          alt_text,
          display_order
        )
      `
      )
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ Erro Supabase:', {
        message: error.message,
        code: error.code,
        details: error.details,
      });

      // Detectar problema específico
      if (error.message?.includes('permission denied')) {
        console.error('⚠️ ERRO DE PERMISSÃO DETECTADO!');
        console.error('❌ Execute o script: migrations/fix_database_permissions.sql');
        console.error('📖 Veja as instruções em: DATABASE_FIX_GUIDE.md');
      } else if (error.message?.includes('relation') && error.message?.includes('does not exist')) {
        console.error('⚠️ TABELAS NÃO EXISTEM!');
        console.error('❌ Execute o script: migrations/fix_database_permissions.sql');
      }

      // Se algum erro de permissão, tentar com supabaseAdmin se disponível
      if (supabaseAdmin) {
        console.log('🔄 Erro detectado, retentando com supabaseAdmin...');
        const { data: adminData, error: adminError } = await supabaseAdmin
          .from('products')
          .select(
            `
            *,
            product_variants (
              id,
              color,
              size,
              stock,
              price
            ),
            product_images (
              image_url,
              alt_text,
              display_order
            )
          `
          )
          .order('created_at', { ascending: false });

        if (adminError) {
          console.error('❌ Erro mesmo com admin:', {
            message: adminError.message,
            code: adminError.code,
          });

          // Retornar erro mais informativo
          let errorMessage = adminError.message;
          if (adminError.message?.includes('permission denied')) {
            errorMessage = `Erro de permissão no banco de dados. Execute: migrations/fix_database_permissions.sql no Supabase SQL Editor`;
          } else if (adminError.message?.includes('does not exist')) {
            errorMessage = `Tabelas do banco não estão configuradas. Execute: migrations/fix_database_permissions.sql`;
          }

          return NextResponse.json(
            {
              error: errorMessage,
              details: {
                code: adminError.code,
                message: adminError.message,
                hint: 'Veja DATABASE_FIX_GUIDE.md para instruções',
              },
            },
            { status: 500 }
          );
        }

        if (!adminData) {
          return NextResponse.json([]);
        }

        const formatted = (adminData || []).map((p: any) => ({
          id: p?.id,
          name: p?.name,
          price: Number(p?.price || 0),
          image_url: p?.image_url,
          category: p?.category || 'Mais vendidos',
          description: p?.description || '',
          is_promotion: p?.is_promotion || false,
          original_price: p?.original_price ? Number(p.original_price) : undefined,
          sales_count: p?.sales_count || 0,
          product_variants: p?.product_variants || [],
          product_images: p?.product_images || [],
        }));

        console.log('✅ Produtos carregados com admin:', formatted.length);
        return NextResponse.json(formatted);
      }

      // Se chegou aqui, retorna mensagem de erro clara
      let errorMessage = error.message;
      if (error.message?.includes('permission denied')) {
        errorMessage = `Erro de permissão no banco de dados. Execute: migrations/fix_database_permissions.sql no Supabase SQL Editor`;
      } else if (error.message?.includes('does not exist')) {
        errorMessage = `Tabelas do banco não estão configuradas. Execute: migrations/fix_database_permissions.sql`;
      }

      return NextResponse.json(
        {
          error: errorMessage,
          code: error.code,
          hint: 'Veja DATABASE_FIX_GUIDE.md para instruções',
        },
        { status: 403 }
      );
    }

    if (!data) {
      console.warn('⚠️ Query retornou null');
      return NextResponse.json([]);
    }

    // Mapear dados
    const formattedData = (data || []).map((p: any) => ({
      id: p?.id,
      name: p?.name,
      price: Number(p?.price || 0),
      image_url: p?.image_url,
      category: p?.category || 'Mais vendidos',
      description: p?.description || '',
      is_promotion: p?.is_promotion || false,
      original_price: p?.original_price ? Number(p.original_price) : undefined,
      sales_count: p?.sales_count || 0,
      product_variants: p?.product_variants || [],
      product_images: p?.product_images || [],
    }));

    console.log('✅ Produtos encontrados:', formattedData.length);
    return NextResponse.json(formattedData);
  } catch (error: any) {
    console.error('❌ Erro geral:', error);
    return NextResponse.json(
      {
        error: error.message || 'Erro interno',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { name, price, category, image_url, description, quantity } = body;

    if (!name || !price) {
      return NextResponse.json({ error: 'Nome e preço são obrigatórios' }, { status: 400 });
    }

    // Usar admin client para criar produtos
    const client = supabaseAdmin || supabase;

    const { data: product, error: productError } = await client
      .from('products')
      .insert({
        name,
        price: parseFloat(price),
        category: category || null,
        image_url: image_url || null,
        description: description || null,
      })
      .select()
      .single();

    if (productError) {
      console.error('Erro ao criar produto:', productError);
      throw productError;
    }

    return NextResponse.json({
      id: product.id,
      nome: product.name,
      preco: Number(product.price),
      imagem_url: product.image_url,
      categoria: product.category || 'Mais vendidos',
      descricao: product.description,
    });
  } catch (error: any) {
    console.error('Erro ao criar produto:', error);
    return NextResponse.json(
      {
        error: error.message || 'Erro ao criar produto',
      },
      { status: 500 }
    );
  }
}
