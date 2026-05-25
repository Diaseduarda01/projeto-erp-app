import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, LayoutDashboard, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import type { LoginResponse } from "@/lib/api";

function decodePayload(raw: string): LoginResponse {
  const normalized = raw.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const json = atob(padded);
  return JSON.parse(json) as LoginResponse;
}

const AuthGoogleCallback = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { loginComPayload } = useAuth();
  const { toast } = useToast();
  const ranRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;

    const raw = params.get("payload");
    if (!raw) {
      setError("Resposta inválida do servidor.");
      return;
    }

    try {
      const data = decodePayload(raw);
      loginComPayload(data);

      if (data.superAdmin) {
        navigate("/platform-admin", { replace: true });
      } else if ((data.empresas?.length ?? 0) > 1) {
        toast({
          title: "Bem-vindo!",
          description: "Você tem acesso a múltiplas empresas — selecione no menu superior.",
        });
        navigate("/admin", { replace: true });
      } else {
        navigate("/admin", { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao processar resposta do Google.");
    }
  }, [params, loginComPayload, navigate, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <LayoutDashboard className="h-7 w-7 text-primary" />
            <h1 className="text-2xl font-semibold text-foreground">ERP</h1>
          </div>
        </div>

        <Card>
          {!error ? (
            <>
              <CardHeader>
                <CardTitle className="text-xl">Conectando com Google...</CardTitle>
                <CardDescription>Estamos finalizando seu acesso.</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center py-6">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader>
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-6 w-6" />
                  <CardTitle className="text-xl">Falha no login com Google</CardTitle>
                </div>
                <CardDescription>{error}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full" onClick={() => navigate("/login", { replace: true })}>
                  Voltar para o login
                </Button>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AuthGoogleCallback;
