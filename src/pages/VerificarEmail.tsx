import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle2, AlertCircle, LayoutDashboard } from "lucide-react";
import { authApi } from "@/lib/api";

type Status = "loading" | "success" | "error";

const VerificarEmail = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token");
  const [status, setStatus] = useState<Status>(token ? "loading" : "error");
  const [errorMsg, setErrorMsg] = useState("Link inválido ou expirado.");

  useEffect(() => {
    if (!token) return;
    authApi
      .verificarEmail(token)
      .then(() => setStatus("success"))
      .catch((err: any) => {
        setErrorMsg(err?.message || "Link inválido ou expirado.");
        setStatus("error");
      });
  }, [token]);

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
          {status === "loading" && (
            <>
              <CardHeader>
                <CardTitle className="text-xl">Verificando e-mail...</CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center py-6">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </CardContent>
            </>
          )}

          {status === "success" && (
            <>
              <CardHeader>
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle2 className="h-6 w-6" />
                  <CardTitle className="text-xl">E-mail verificado!</CardTitle>
                </div>
                <CardDescription>Sua conta está ativa. Você já pode fazer login.</CardDescription>
              </CardHeader>
              <CardFooter>
                <Button className="w-full" onClick={() => navigate("/login")}>
                  Ir para o login
                </Button>
              </CardFooter>
            </>
          )}

          {status === "error" && (
            <>
              <CardHeader>
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-6 w-6" />
                  <CardTitle className="text-xl">Não foi possível verificar</CardTitle>
                </div>
                <CardDescription>{errorMsg}</CardDescription>
              </CardHeader>
              <CardFooter>
                <Button variant="outline" className="w-full" onClick={() => navigate("/login")}>
                  Ir para o login
                </Button>
              </CardFooter>
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

export default VerificarEmail;
