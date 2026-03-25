import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, supabase } from '@/lib/supabase';

const authClient = supabaseAdmin || supabase;

async function getAuthenticatedUser(request: NextRequest) {
  const authHeader = request.headers.get('Authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

  if (!token) {
    throw new Error('Usuário não autenticado');
  }

  const { data: userData, error: userError } = await authClient.auth.getUser(token);
  if (userError || !userData.user) {
    throw new Error('Usuário não autenticado');
  }

  return userData.user;
}

interface UpdateProfileRequest {
  full_name?: string;
  phone?: string;
  avatar_url?: string;
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    const userId = user.id;
    const client = supabaseAdmin || supabase;

    // Buscar perfil do usuário
    const { data: profile, error } = await client
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      // PGRST116 = not found
      console.error('Erro ao buscar perfil:', error);
      return NextResponse.json(
        { error: 'Erro ao buscar perfil', details: error?.message },
        { status: 500 }
      );
    }

    // Se não existe, retornar perfil vazio com email do auth
    const userProfile = profile || {
      id: userId,
      email: user.email,
      full_name: null,
      phone: null,
      avatar_url: null,
      role: 'user',
    };

    return NextResponse.json({
      success: true,
      profile: userProfile,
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
    const user = await getAuthenticatedUser(request);
    const userId = user.id;
    const email = user.email;
    const client = supabaseAdmin || supabase;

    // Criar perfil padrão para novo usuário
    const { error } = await client
      .from('user_profiles')
      .insert({
        id: userId,
        email: email,
        full_name: null,
        role: 'user',
      })
      .select()
      .single();

    if (error && error.code !== '23505') {
      // 23505 = duplicate key
      console.error('Erro ao criar perfil:', error);
      return NextResponse.json(
        { error: 'Erro ao criar perfil', details: error?.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Perfil criado com sucesso',
    });
  } catch (error) {
    console.error('Erro ao processar solicitação:', error);
    return NextResponse.json({ error: 'Erro ao processar solicitação' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    const userId = user.id;
    const requestData: UpdateProfileRequest = await request.json();
    const client = supabaseAdmin || supabase;

    // Validar dados
    const updateData: any = {};
    if (requestData.full_name !== undefined) {
      updateData.full_name = requestData.full_name;
    }
    if (requestData.phone !== undefined) {
      updateData.phone = requestData.phone;
    }
    if (requestData.avatar_url !== undefined) {
      updateData.avatar_url = requestData.avatar_url;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'Nenhum campo fornecido para atualização' },
        { status: 400 }
      );
    }

    // Verificar se perfil existe
    const { data: existingProfile } = await client
      .from('user_profiles')
      .select('id')
      .eq('id', userId)
      .single();

    let profile;
    let error;

    if (existingProfile) {
      // Atualizar perfil existente
      const result = await client
        .from('user_profiles')
        .update({
          ...updateData,
          updated_at: new Date(),
        })
        .eq('id', userId)
        .select()
        .single();

      profile = result.data;
      error = result.error;
    } else {
      // Criar novo perfil
      const result = await client
        .from('user_profiles')
        .insert({
          id: userId,
          email: user.email,
          role: 'user',
          ...updateData,
        })
        .select()
        .single();

      profile = result.data;
      error = result.error;
    }

    if (error) {
      console.error('Erro ao atualizar perfil:', error);
      return NextResponse.json(
        { error: 'Erro ao atualizar perfil', details: error?.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      profile: profile,
      message: 'Perfil atualizado com sucesso',
    });
  } catch (error) {
    console.error('Erro ao processar solicitação:', error);
    return NextResponse.json({ error: 'Erro ao processar solicitação' }, { status: 500 });
  }
}
