'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, CheckCircle, AlertCircle } from 'lucide-react';

function ConfirmEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email');

  const [confirmationStatus, setConfirmationStatus] = useState<'pending' | 'success' | 'error'>(
    'pending'
  );
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Verificar se há token de confirmação na URL
    const token = searchParams.get('token');
    const type = searchParams.get('type');

    if (token && type === 'email') {
      // Token encontrado, pode tentar confirmar automaticamente se desejar
      console.log('Token de confirmação encontrado:', token);
    }
  }, [searchParams]);

  const handleResendEmail = async () => {
    if (!email) {
      setConfirmationStatus('error');
      setMessage('Email não encontrado.');
      return;
    }

    try {
      const response = await fetch('/api/auth/resend-confirmation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setConfirmationStatus('success');
        setMessage('Email de confirmação enviado com sucesso!');
      } else {
        const data = await response.json();
        setConfirmationStatus('error');
        setMessage(data.error || 'Erro ao reenviar email.');
      }
    } catch (error) {
      setConfirmationStatus('error');
      setMessage('Erro ao reenviar email. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          {confirmationStatus === 'pending' && (
            <>
              <div className="flex justify-center">
                <Mail className="w-12 h-12 text-primary" />
              </div>
              <CardTitle className="text-2xl">Confirme seu Email</CardTitle>
              <p className="text-muted-foreground text-sm">
                Enviamos um email de confirmação para:
              </p>
              <p className="font-semibold text-sm break-all">{email}</p>
            </>
          )}

          {confirmationStatus === 'success' && (
            <>
              <div className="flex justify-center">
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
              <CardTitle className="text-2xl">Email Enviado!</CardTitle>
              <p className="text-muted-foreground text-sm">
                Um novo email de confirmação foi enviado. Por favor, verifique sua caixa de entrada.
              </p>
            </>
          )}

          {confirmationStatus === 'error' && (
            <>
              <div className="flex justify-center">
                <AlertCircle className="w-12 h-12 text-red-500" />
              </div>
              <CardTitle className="text-2xl">Oops!</CardTitle>
              <p className="text-muted-foreground text-sm">{message}</p>
            </>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
            <p className="font-semibold">Como confirmar seu email:</p>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
              <li>Verifique seu email (pode estar no spam)</li>
              <li>Clique no link de confirmação no email</li>
              <li>Você será redirecionado para fazer login</li>
              <li>Acesse sua conta com as credenciais criadas</li>
            </ol>
          </div>

          {confirmationStatus === 'pending' && (
            <>
              <Button onClick={handleResendEmail} variant="outline" className="w-full">
                Reenviar Email
              </Button>

              <div className="text-center text-sm">
                <p className="text-muted-foreground">
                  Prefere tentar novamente?{' '}
                  <Link href="/register" className="text-primary hover:underline font-semibold">
                    Registrar novamente
                  </Link>
                </p>
              </div>
            </>
          )}

          {(confirmationStatus === 'success' || confirmationStatus === 'error') && (
            <Button onClick={() => router.push('/login')} className="w-full">
              Ir para Login
            </Button>
          )}

          <div className="text-center text-xs text-muted-foreground">
            <p>
              Já tem conta?{' '}
              <Link href="/login" className="text-primary hover:underline font-semibold">
                Faça login aqui
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ConfirmEmailPage() {
  return (
    <Suspense
      fallback={<div className="min-h-screen flex items-center justify-center">Carregando...</div>}
    >
      <ConfirmEmailContent />
    </Suspense>
  );
}
