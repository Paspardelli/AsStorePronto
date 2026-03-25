import { supabaseAdmin } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'Email é obrigatório' }, { status: 400 });
    }

    if (!supabaseAdmin) {
      return NextResponse.json({ error: 'Admin client não disponível' }, { status: 500 });
    }

    // Reenviar email de confirmação
    const { error } = await supabaseAdmin.auth.resend({
      type: 'signup',
      email: email,
    });

    if (error) {
      console.error('Erro ao reenviar email:', error);
      return NextResponse.json(
        { error: error.message || 'Erro ao reenviar email de confirmação' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: 'Email de confirmação reenviado com sucesso',
      success: true,
    });
  } catch (error: any) {
    console.error('Erro:', error);
    return NextResponse.json(
      { error: error.message || 'Erro ao processar requisição' },
      { status: 500 }
    );
  }
}
