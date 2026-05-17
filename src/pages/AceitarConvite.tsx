import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, LayoutDashboard, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authApi } from "@/lib/api";

const schema = z
  .object({
    nome:         z.string().min(1, "Informe seu nome").max(120),
    senha:        z.string().min(6, "Mínimo 6 caracteres"),
    confirmSenha: z.string().min(1, "Confirme a senha"),
  })
  .refine((d) => d.senha === d.confirmSenha, {
    message: "As senhas não coincidem",
    path: ["confirmSenha"],
  });

type FormData = z.infer<typeof schema>;

const FieldError = ({ msg }: { msg?: string }) =>
  msg ? <p className="text-xs text-destructive mt-1">{msg}</p> : null;

const AceitarConvite = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const token = params.get("token");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    if (!token) return;
    try {
      const { empresaNome } = await authApi.aceitarConvite(token, data.senha, data.nome);
      toast({
        title: "Convite aceito!",
        description: `Você agora faz parte de ${empresaNome}. Faça login para continuar.`,
      });
      navigate("/login");
    } catch (err: any) {
      toast({ title: "Erro", description: err?.message, variant: "destructive" });
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <CardTitle className="text-xl">Link inválido</CardTitle>
            </div>
            <CardDescription>Este link de convite não é válido. Solicite um novo convite ao administrador.</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button variant="outline" onClick={() => navigate("/login")}>Ir para o login</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <LayoutDashboard className="h-7 w-7 text-primary" />
            <h1 className="text-2xl font-semibold text-foreground">ERP</h1>
          </div>
          <p className="text-sm text-muted-foreground">Você foi convidado para o sistema</p>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Criar sua senha</CardTitle>
            <CardDescription>Informe seus dados para ativar o acesso</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Seu nome</Label>
                <Input id="nome" placeholder="Nome Sobrenome" {...register("nome")} />
                <FieldError msg={errors.nome?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="senha">Senha</Label>
                <Input id="senha" type="password" placeholder="Mínimo 6 caracteres" {...register("senha")} />
                <FieldError msg={errors.senha?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmSenha">Confirmar senha</Label>
                <Input id="confirmSenha" type="password" placeholder="••••••••" {...register("confirmSenha")} />
                <FieldError msg={errors.confirmSenha?.message} />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Ativando conta...
                  </>
                ) : (
                  "Ativar conta"
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default AceitarConvite;
