import { supabaseAdmin } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { email, password, fullName } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email e senha são obrigatórios' }, { status: 400 });
    }

    if (!supabaseAdmin) {
      return NextResponse.json({ error: 'Admin client não disponível' }, { status: 500 });
    }

    // Criar usuário com admin client e enviar email de confirmação
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      user_metadata: {
        full_name: fullName || '',
      },
      email_confirm: false, // Email precisa ser confirmado
    });

    if (error) {
      console.error('Erro ao criar usuário:', error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Enviar email de confirmação
    const { error: emailError } = await supabaseAdmin.auth.resend({
      type: 'signup',
      email: email,
    });

    if (emailError) {
      console.log(
        'Aviso: Email de confirmação não pôde ser enviado (pode estar com limite)',
        emailError
      );
      // Não retornar erro, pois o usuário foi criado
    }

    return NextResponse.json({
      message: 'Usuário criado com sucesso. Verifique seu email para confirmar a conta.',
      user: data.user,
      requiresEmailConfirmation: true,
    });
  } catch (error: any) {
    console.error('Erro na criação de usuário:', error);
    return NextResponse.json({ error: error.message || 'Erro ao criar usuário' }, { status: 500 });
  }
}
