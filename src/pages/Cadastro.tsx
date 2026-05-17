import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, LayoutDashboard, CheckCircle2, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { empresaApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const cadastroSchema = z
  .object({
    nome:        z.string().min(1, "Nome da empresa é obrigatório").max(120),
    slug:        z.string().min(2, "Slug deve ter ao menos 2 caracteres").max(60)
                  .regex(/^[a-z0-9-]+$/, "Apenas letras minúsculas, números e hífens"),
    adminNome:   z.string().min(1, "Seu nome é obrigatório").max(120),
    adminEmail:  z.string().email("E-mail inválido"),
    adminSenha:  z.string().min(6, "Mínimo 6 caracteres"),
    confirmSenha: z.string().min(1, "Confirme a senha"),
  })
  .refine((d) => d.adminSenha === d.confirmSenha, {
    message: "As senhas não coincidem",
    path: ["confirmSenha"],
  });

type CadastroForm = z.infer<typeof cadastroSchema>;

const FieldError = ({ msg }: { msg?: string }) =>
  msg ? <p className="text-xs text-destructive mt-1">{msg}</p> : null;

const Cadastro = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [slugAvail, setSlugAvail] = useState<boolean | null>(null);
  const [checkingSlug, setCheckingSlug] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CadastroForm>({ resolver: zodResolver(cadastroSchema) });

  const nomeValue = watch("nome");
  const slugValue = watch("slug");

  useEffect(() => {
    if (nomeValue && !slugValue) {
      const auto = nomeValue.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
      setValue("slug", auto, { shouldValidate: false });
    }
  }, [nomeValue]);

  useEffect(() => {
    if (!slugValue || slugValue.length < 2) { setSlugAvail(null); return; }
    setCheckingSlug(true);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const { disponivel } = await empresaApi.checkSlug(slugValue);
        setSlugAvail(disponivel);
      } finally {
        setCheckingSlug(false);
      }
    }, 500);
    return () => clearTimeout(debounceRef.current);
  }, [slugValue]);

  const onSubmit = async (data: CadastroForm) => {
    try {
      await empresaApi.registrar({
        nome: data.nome,
        slug: data.slug,
        adminNome: data.adminNome,
        adminEmail: data.adminEmail,
        adminSenha: data.adminSenha,
      });
      toast({
        title: "Conta criada!",
        description: "Verifique seu e-mail para ativar o acesso.",
      });
      navigate("/login");
    } catch (err: any) {
      toast({ title: "Erro", description: err?.message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <LayoutDashboard className="h-7 w-7 text-primary" />
            <h1 className="text-2xl font-semibold text-foreground">ERP</h1>
          </div>
          <p className="text-sm text-muted-foreground">Crie sua conta gratuitamente</p>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Criar conta</CardTitle>
            <CardDescription>Dados da empresa e do administrador</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Empresa</p>

              <div className="space-y-2">
                <Label htmlFor="nome">Nome da empresa</Label>
                <Input id="nome" placeholder="Meu Salão" {...register("nome")} />
                <FieldError msg={errors.nome?.message} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Identificador (slug)</Label>
                <div className="relative">
                  <Input
                    id="slug"
                    placeholder="meu-salao"
                    {...register("slug")}
                    className={cn(
                      slugAvail === true && "border-green-500 focus-visible:ring-green-500",
                      slugAvail === false && "border-destructive focus-visible:ring-destructive"
                    )}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {checkingSlug && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                    {!checkingSlug && slugAvail === true && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                    {!checkingSlug && slugAvail === false && <XCircle className="h-4 w-4 text-destructive" />}
                  </div>
                </div>
                {slugAvail === true && <p className="text-xs text-green-600">Disponível</p>}
                {slugAvail === false && <p className="text-xs text-destructive">Slug já está em uso</p>}
                <FieldError msg={errors.slug?.message} />
              </div>

              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide pt-2">Administrador</p>

              <div className="space-y-2">
                <Label htmlFor="adminNome">Seu nome</Label>
                <Input id="adminNome" placeholder="Nome Sobrenome" {...register("adminNome")} />
                <FieldError msg={errors.adminNome?.message} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminEmail">E-mail</Label>
                <Input id="adminEmail" type="email" placeholder="admin@empresa.com" {...register("adminEmail")} />
                <FieldError msg={errors.adminEmail?.message} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminSenha">Senha</Label>
                <Input id="adminSenha" type="password" placeholder="Mínimo 6 caracteres" {...register("adminSenha")} />
                <FieldError msg={errors.adminSenha?.message} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmSenha">Confirmar senha</Label>
                <Input id="confirmSenha" type="password" placeholder="••••••••" {...register("confirmSenha")} />
                <FieldError msg={errors.confirmSenha?.message} />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button type="submit" className="w-full" disabled={isSubmitting || slugAvail === false}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Criando conta...
                  </>
                ) : (
                  "Criar conta"
                )}
              </Button>
              <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Já tenho uma conta
              </Link>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Cadastro;
