'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Mail, CheckCircle } from 'lucide-react';

interface RegisterFormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterFormData>();
  const [isLoading, setIsLoading] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const { toast } = useToast();
  const router = useRouter();

  const password = watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    if (data.password !== data.confirmPassword) {
      toast({
        title: 'Erro',
        description: 'As senhas não coincidem.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      console.log('Iniciando registro com:', data.email);

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          fullName: data.fullName,
        }),
      });

      console.log('Resposta da API:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Erro na resposta:', errorData);
        throw new Error(errorData.error || 'Erro ao criar conta');
      }

      const responseData = await response.json();
      console.log('Conta criada com sucesso:', responseData);

      setRegisteredEmail(data.email);
      setRegistrationSuccess(true);

      toast({
        title: '✓ Conta criada com sucesso!',
        description: 'Enviamos um email de confirmação para você.',
      });

      setTimeout(() => {
        router.push(`/confirm-email?email=${encodeURIComponent(data.email)}`);
      }, 2000);
    } catch (error: any) {
      console.error('Erro no registro:', error);
      toast({
        title: 'Erro ao criar conta',
        description: error.message || 'Falha ao criar conta. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (registrationSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="bg-green-100 p-4 rounded-full">
                <Mail className="w-12 h-12 text-green-600" />
              </div>
            </div>
            <CardTitle className="text-2xl text-green-600">Conta Criada com Sucesso!</CardTitle>
            <p className="text-muted-foreground">Um email de confirmação foi enviado para:</p>
            <p className="font-semibold text-sm break-all text-primary">{registeredEmail}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-linear-to-r from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200 space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-blue-600 shrink-0" />
                <p className="font-semibold text-blue-900">Próximo passo:</p>
              </div>
              <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800 ml-2">
                <li>
                  <strong>Verifique seu email</strong> (procure na caixa de entrada ou spam)
                </li>
                <li>
                  <strong>Clique no link</strong> de confirmação enviado por nós
                </li>
                <li>
                  <strong>Faça seu login</strong> com as credenciais criadas
                </li>
              </ol>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg">
              <p className="text-xs text-amber-800">
                💡 Dica: Se você não receber o email em alguns minutos, verifique a pasta de spam ou
                clique em "Reenviar email" na página de confirmação.
              </p>
            </div>

            <Button
              onClick={() =>
                router.push(`/confirm-email?email=${encodeURIComponent(registeredEmail)}`)
              }
              className="w-full"
            >
              Ir para Confirmação de Email
            </Button>

            <div className="text-center text-xs text-muted-foreground">
              <p>
                Voltou para aqui?{' '}
                <Link href="/login" className="text-primary hover:underline font-semibold">
                  Fazer login
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Criar Conta</CardTitle>
          <p className="text-muted-foreground">Junte-se à AsStore</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Nome Completo</Label>
              <Input
                id="fullName"
                type="text"
                {...register('fullName', {
                  required: 'Nome é obrigatório',
                  minLength: {
                    value: 3,
                    message: 'Nome deve ter pelo menos 3 caracteres',
                  },
                })}
                placeholder="Seu nome completo"
              />
              {errors.fullName && (
                <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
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
                {...register('password', {
                  required: 'Senha é obrigatória',
                  minLength: {
                    value: 6,
                    message: 'Senha deve ter pelo menos 6 caracteres',
                  },
                })}
                placeholder="Sua senha"
              />
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="confirmPassword">Confirmar Senha</Label>
              <Input
                id="confirmPassword"
                type="password"
                {...register('confirmPassword', {
                  required: 'Confirmação de senha é obrigatória',
                  validate: (value) => value === password || 'As senhas não coincidem',
                })}
                placeholder="Confirme sua senha"
              />
              {errors.confirmPassword && (
                <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? 'Criando conta...' : 'Criar Conta'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Já tem uma conta?{' '}
              <Link href="/login" className="text-primary hover:underline">
                Entrar
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
