import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "request">("login");
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulating login - replace with actual auth logic
    setTimeout(() => {
      if (email && password) {
        toast({
          title: "Login realizado com sucesso!",
          description: "Bem-vinda ao painel administrativo.",
        });
        navigate("/admin");
      } else {
        toast({
          title: "Erro no login",
          description: "Por favor, verifique suas credenciais.",
          variant: "destructive",
        });
      }
      setIsLoading(false);
    }, 1000);
  };

  const handleRequestAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      toast({
        title: "Solicitação enviada!",
        description: "Um administrador irá analisar sua solicitação em breve.",
      });
      setMode("login");
      setEmail("");
      setPassword("");
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-noir flex items-center justify-center p-4">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />

      <div className="w-full max-w-md relative z-10">
        {/* Back button */}
        <Link
          to="/"
          className="inline-flex items-center text-cream/60 hover:text-cream mb-8 transition-colors"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar ao site
        </Link>

        <Card className="bg-cream/5 border-cream/10 shadow-elegant">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <span className="text-4xl font-serif font-semibold tracking-wider text-gold-gradient">
                MUSA
              </span>
              <span className="ml-2 text-lg font-sans text-cream/60 tracking-widest self-end mb-1">
                SP
              </span>
            </div>
            <CardTitle className="text-2xl font-serif text-cream">
              {mode === "login" ? "Área Administrativa" : "Solicitar Acesso"}
            </CardTitle>
            <CardDescription className="text-cream/60">
              {mode === "login"
                ? "Entre com suas credenciais para acessar o painel"
                : "Preencha os dados para solicitar acesso"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={mode === "login" ? handleLogin : handleRequestAccess} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-cream/80">
                  E-mail
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-cream/5 border-cream/20 text-cream placeholder:text-cream/40 focus:border-primary"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-cream/80">
                  Senha
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-cream/5 border-cream/20 text-cream placeholder:text-cream/40 focus:border-primary pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/60 hover:text-cream"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {mode === "request" && (
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-cream/80">
                    Nome completo
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Seu nome"
                    className="bg-cream/5 border-cream/20 text-cream placeholder:text-cream/40 focus:border-primary"
                    required
                  />
                </div>
              )}

              <Button
                type="submit"
                variant="gold"
                className="w-full"
                size="lg"
                disabled={isLoading}
              >
                {isLoading
                  ? "Carregando..."
                  : mode === "login"
                  ? "Entrar"
                  : "Solicitar Acesso"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              {mode === "login" ? (
                <button
                  onClick={() => setMode("request")}
                  className="text-sm text-cream/60 hover:text-primary transition-colors"
                >
                  Não tem acesso? <span className="underline">Solicitar cadastro</span>
                </button>
              ) : (
                <button
                  onClick={() => setMode("login")}
                  className="text-sm text-cream/60 hover:text-primary transition-colors"
                >
                  Já tem acesso? <span className="underline">Fazer login</span>
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
