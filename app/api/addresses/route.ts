import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, supabase } from '@/lib/supabase';

const authClient = supabaseAdmin || supabase;

async function getAuthenticatedUserId(request: NextRequest) {
  const authHeader = request.headers.get('Authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

  if (!token) {
    throw new Error('Usuário não autenticado');
  }

  const { data: userData, error: userError } = await authClient.auth.getUser(token);
  if (userError || !userData.user) {
    throw new Error('Usuário não autenticado');
  }

  return userData.user.id;
}

interface CreateAddressRequest {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  postal_code: string;
  label?: string;
  is_default?: boolean;
}

export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const client = supabaseAdmin || supabase;

    // Buscar endereços do usuário
    const { data: addresses, error } = await client
      .from('user_addresses')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar endereços:', error);
      return NextResponse.json(
        { error: 'Erro ao buscar endereços', details: error?.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      addresses: addresses || [],
    });
  } catch (error) {
    console.error('Erro ao processar solicitação:', error);
    if (error instanceof Error && error.message === 'Usuário não autenticado') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: 'Erro ao processar solicitação' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const requestData: CreateAddressRequest = await request.json();

    // Validação básica
    const required = ['street', 'number', 'neighborhood', 'city', 'state', 'postal_code'];
    for (const field of required) {
      if (!requestData[field as keyof CreateAddressRequest]) {
        return NextResponse.json({ error: `Campo obrigatório: ${field}` }, { status: 400 });
      }
    }

    const client = supabaseAdmin || supabase;

    // Se é endereço padrão, desmarcar outros
    if (requestData.is_default) {
      await client.from('user_addresses').update({ is_default: false }).eq('user_id', userId);
    }

    // Criar novo endereço
    const { data: address, error } = await client
      .from('user_addresses')
      .insert({
        user_id: userId,
        street: requestData.street,
        number: requestData.number,
        complement: requestData.complement || null,
        neighborhood: requestData.neighborhood,
        city: requestData.city,
        state: requestData.state,
        postal_code: requestData.postal_code,
        label: requestData.label || 'Residencial',
        is_default: requestData.is_default || false,
      })
      .select()
      .single();

    if (error) {
      console.error('Erro ao criar endereço:', error);
      return NextResponse.json(
        { error: 'Erro ao criar endereço', details: error?.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      address: address,
      message: 'Endereço criado com sucesso',
    });
  } catch (error) {
    console.error('Erro ao processar solicitação:', error);
    if (error instanceof Error && error.message === 'Usuário não autenticado') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: 'Erro ao processar solicitação' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const requestData = await request.json();
    const { address_id, ...updateData } = requestData;

    if (!address_id) {
      return NextResponse.json({ error: 'ID do endereço é obrigatório' }, { status: 400 });
    }

    const client = supabaseAdmin || supabase;

    // Verificar se o endereço pertence ao usuário
    const { data: address, error: checkError } = await client
      .from('user_addresses')
      .select('id')
      .eq('id', address_id)
      .eq('user_id', userId)
      .single();

    if (checkError || !address) {
      return NextResponse.json({ error: 'Endereço não encontrado' }, { status: 404 });
    }

    // Se é endereço padrão, desmarcar outros
    if (updateData.is_default) {
      await client.from('user_addresses').update({ is_default: false }).eq('user_id', userId);
    }

    // Atualizar endereço
    const { error: updateError } = await client
      .from('user_addresses')
      .update({
        ...updateData,
        updated_at: new Date(),
      })
      .eq('id', address_id);

    if (updateError) {
      console.error('Erro ao atualizar endereço:', updateError);
      return NextResponse.json(
        { error: 'Erro ao atualizar endereço', details: updateError?.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Endereço atualizado com sucesso',
    });
  } catch (error) {
    console.error('Erro ao processar solicitação:', error);
    if (error instanceof Error && error.message === 'Usuário não autenticado') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: 'Erro ao processar solicitação' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const { searchParams } = new URL(request.url);
    const addressId = searchParams.get('id');

    if (!addressId) {
      return NextResponse.json({ error: 'ID do endereço é obrigatório' }, { status: 400 });
    }

    const client = supabaseAdmin || supabase;

    // Verificar se o endereço pertence ao usuário
    const { data: address, error: checkError } = await client
      .from('user_addresses')
      .select('id')
      .eq('id', addressId)
      .eq('user_id', userId)
      .single();

    if (checkError || !address) {
      return NextResponse.json({ error: 'Endereço não encontrado' }, { status: 404 });
    }

    // Deletar endereço
    const { error: deleteError } = await client.from('user_addresses').delete().eq('id', addressId);

    if (deleteError) {
      console.error('Erro ao deletar endereço:', deleteError);
      return NextResponse.json(
        { error: 'Erro ao deletar endereço', details: deleteError?.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Endereço deletado com sucesso',
    });
  } catch (error) {
    console.error('Erro ao processar solicitação:', error);
    if (error instanceof Error && error.message === 'Usuário não autenticado') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: 'Erro ao processar solicitação' }, { status: 500 });
  }
}
