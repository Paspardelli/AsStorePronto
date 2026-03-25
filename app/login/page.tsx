'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Home, AlertTriangle } from 'lucide-react';

interface LoginFormData {
  email: string;
  password: string;
}

export default function LoginPage() {
  const { user, session, signIn } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();
  const [isLoading, setIsLoading] = useState(false);
  const [emailNotConfirmed, setEmailNotConfirmed] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  // Debug: mostrar estado atual
  console.log('🔄 Estado do login - User:', user?.email, 'Session:', !!session);
  console.log('📝 Form errors:', errors);

  // Debug: verificar se handleSubmit está funcionando
  const debugHandleSubmit = (data: LoginFormData) => {
    console.log('🚀 handleSubmit foi chamado com dados:', data);
    return onSubmit(data);
  };

  const onSubmit = async (data: LoginFormData) => {
    console.log('🎯 onSubmit foi chamado com dados:', data);
    setIsLoading(true);
    setLoginError(null);

    try {
      if (!data.email || !data.password) {
        throw new Error('Email e senha são obrigatórios');
      }

      console.log('🔐 Tentando fazer login...');
      await signIn(data.email, data.password);
      console.log('✅ SignIn executado sem erro');

      setEmailNotConfirmed(false);
      toast({
        title: 'Login realizado com sucesso!',
        description: 'Bem-vindo à AsStore.',
      });
      router.push('/');
    } catch (error: any) {
      console.log('❌ Erro no login:', error?.message || error);

      // Verificar se o erro é de email não confirmado
      if (
        error?.message?.includes('Email não confirmado') ||
        error?.message?.includes('Email not confirmed') ||
        error?.message?.includes('email_not_confirmed')
      ) {
        setEmailNotConfirmed(true);
        setPendingEmail(data.email);
        setLoginError(null);
        toast({
          title: 'Email não confirmado',
          description: 'Por favor, confirme seu email para continuar.',
          variant: 'destructive',
        });
      } else if (
        error?.message?.includes('Credenciais inválidas') ||
        error?.message?.includes('Invalid login credentials') ||
        error?.message?.includes('Invalid')
      ) {
        setLoginError('Conta não encontrada ou senha incorreta');
        toast({
          title: 'Falha no login',
          description: 'Verifique seus dados e tente novamente.',
          variant: 'destructive',
        });
      } else {
        setLoginError(error?.message || 'Falha ao fazer login. Tente novamente.');
        toast({
          title: 'Erro no login',
          description: error?.message || 'Falha ao fazer login. Tente novamente.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!pendingEmail) return;

    try {
      setIsLoading(true);
      const response = await fetch('/api/auth/resend-confirmation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: pendingEmail }),
      });

      if (response.ok) {
        toast({
          title: 'Email reenviado',
          description: 'Verifique sua caixa de entrada.',
        });
        router.push(`/confirm-email?email=${encodeURIComponent(pendingEmail)}`);
      } else {
        const data = await response.json();
        toast({
          title: 'Erro',
          description: data.error || 'Erro ao reenviar email.',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || 'Erro ao processar requisição.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Entrar na AsStore</CardTitle>
          <p className="text-muted-foreground">Acesse sua conta para gerenciar produtos</p>
        </CardHeader>
        <CardContent>
          {loginError && (
            <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 rounded flex gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-700">Falha no login</p>
                <p className="text-sm text-red-600 mt-1">{loginError}</p>
                <p className="text-xs text-red-500 mt-2">
                  Não tem uma conta?{' '}
                  <button
                    onClick={() => router.push('/register')}
                    className="underline font-semibold hover:text-red-700"
                  >
                    Crie uma agora
                  </button>
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(debugHandleSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                onFocus={() => setLoginError(null)}
                {...register('email', {
                  required: 'Email é obrigatório',
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: 'Email inválido',
                  },
                })}
                placeholder="seu@email.com"
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                onFocus={() => setLoginError(null)}
                {...register('password', { required: 'Senha é obrigatória' })}
                placeholder="Sua senha"
              />
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>

          {emailNotConfirmed && (
            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-800 mb-3">
                <strong>Seu email ainda não foi confirmado.</strong> Verifique sua caixa de entrada
                e clique no link de confirmação.
              </p>
              <Button
                onClick={handleResendConfirmation}
                disabled={isLoading}
                variant="outline"
                className="w-full text-sm"
              >
                {isLoading ? 'Reenviando...' : 'Reenviar Email de Confirmação'}
              </Button>
            </div>
          )}

          <div className="mt-8 space-y-3 border-t pt-6">
            <div className="text-center">
              <p className="text-sm font-semibold text-muted-foreground mb-3">Não tem uma conta?</p>
              <Button onClick={() => router.push('/register')} variant="default" className="w-full">
                Criar Nova Conta
              </Button>
            </div>

            <Button onClick={() => router.push('/')} variant="outline" className="w-full">
              <Home className="w-4 h-4 mr-2" />
              Voltar ao Início
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
