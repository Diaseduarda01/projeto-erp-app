import { useEffect, useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, EyeOff, Loader2, LayoutDashboard, Building2, ChevronRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { LoginResponse } from "@/lib/api";

type Step = "credentials" | "empresa-select";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333";

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, trocarEmpresa } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("credentials");
  const [loginData, setLoginData] = useState<LoginResponse | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ email: "", senha: "" });

  useEffect(() => {
    const err = searchParams.get("error");
    if (err) {
      toast({ title: "Erro no login com Google", description: err, variant: "destructive" });
    }
  }, [searchParams, toast]);

  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/auth/google`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(formData.email, formData.senha);
      if (data.superAdmin) {
        navigate("/platform-admin");
        return;
      }
      if ((data.empresas?.length ?? 0) > 1) {
        setLoginData(data);
        setStep("empresa-select");
      } else {
        navigate("/admin");
      }
    } catch (err: any) {
      toast({
        title: "Erro no login",
        description: err?.message || "Credenciais inválidas.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEmpresa = async (empresaId: string) => {
    setLoading(true);
    try {
      await trocarEmpresa(empresaId);
      navigate("/admin");
    } catch {
      toast({ title: "Erro ao selecionar empresa", variant: "destructive" });
    } finally {
      setLoading(false);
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
          <p className="text-sm text-muted-foreground">Sistema de Gestão Empresarial</p>
        </div>

        {step === "credentials" ? (
          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl">Entrar</CardTitle>
              <CardDescription>Digite suas credenciais para acessar o sistema</CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="senha">Senha</Label>
                  <div className="relative">
                    <Input
                      id="senha"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={formData.senha}
                      onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                      required
                      disabled={loading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-3">
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Entrando...
                    </>
                  ) : (
                    "Entrar"
                  )}
                </Button>
                <div className="relative w-full">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-card px-2 text-muted-foreground">ou continue com</span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full gap-2"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                  Entrar com Google
                </Button>
                <div className="flex items-center justify-between w-full text-sm text-muted-foreground">
                  <Link to="/recuperar-senha" className="hover:text-foreground transition-colors">
                    Esqueci minha senha
                  </Link>
                  <Link to="/cadastro" className="hover:text-foreground transition-colors">
                    Criar conta
                  </Link>
                </div>
              </CardFooter>
            </form>
          </Card>
        ) : (
          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl">Selecione a empresa</CardTitle>
              <CardDescription>
                Você está vinculado a {loginData?.empresas?.length} empresas. Escolha com qual deseja entrar.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {loginData?.empresas?.map((emp) => (
                <button
                  key={emp.id}
                  onClick={() => handleSelectEmpresa(emp.id)}
                  disabled={loading}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted transition-colors text-left",
                    loading && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{emp.nome}</p>
                    <p className="text-xs text-muted-foreground capitalize">{emp.papel.toLowerCase()}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                </button>
              ))}
            </CardContent>
            <CardFooter>
              <button
                onClick={() => setStep("credentials")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Voltar
              </button>
            </CardFooter>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Login;
