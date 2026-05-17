import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Loader2, Building, Users, CreditCard, UserPlus } from "lucide-react";
import { useEmpresa } from "@/hooks/useApi";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const planoLabels: Record<string, string> = {
  BASICO: "Básico",
  PROFISSIONAL: "Profissional",
  ENTERPRISE: "Enterprise",
};

const papelLabels: Record<string, string> = {
  ADMIN: "Administrador",
  GERENTE: "Gerente",
  ATENDENTE: "Atendente",
};

const PAPEIS = [
  { value: "ADMIN", label: "Administrador" },
  { value: "GERENTE", label: "Gerente" },
  { value: "ATENDENTE", label: "Atendente" },
];

const Configuracoes = () => {
  const { empresa, funcionarios, loading, convidar } = useEmpresa();
  const { user, empresa: empresaAtual } = useAuth();
  const { toast } = useToast();

  const [conviteEmail, setConviteEmail] = useState("");
  const [convitePapel, setConvitePapel] = useState("ATENDENTE");
  const [enviando, setEnviando] = useState(false);

  const canConvidar = empresaAtual?.papel === "ADMIN" || empresaAtual?.papel === "GERENTE";

  const handleConvidar = async () => {
    if (!conviteEmail.trim()) {
      toast({ title: "Erro", description: "Informe o e-mail.", variant: "destructive" });
      return;
    }
    setEnviando(true);
    try {
      await convidar({ email: conviteEmail.trim(), papel: convitePapel });
      toast({ title: "Convite enviado", description: `Convite enviado para ${conviteEmail}.` });
      setConviteEmail("");
      setConvitePapel("ATENDENTE");
    } catch {
      toast({ title: "Erro", description: "Não foi possível enviar o convite.", variant: "destructive" });
    } finally {
      setEnviando(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Configurações</h1>
        <p className="text-sm text-muted-foreground mt-1">Informações da sua empresa e equipe</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Building className="h-4 w-4 text-primary" />
              Dados da Empresa
            </CardTitle>
            <CardDescription>Informações cadastradas no sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Nome</span>
                <span className="text-sm font-medium">{empresa?.nome ?? "—"}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Slug</span>
                <span className="text-sm font-mono text-muted-foreground">{empresa?.slug ?? "—"}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Plano</span>
                <Badge variant="secondary">{planoLabels[empresa?.plano ?? ""] ?? empresa?.plano ?? "—"}</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge variant={empresa?.ativo ? "default" : "destructive"}>
                  {empresa?.ativo ? "Ativa" : "Inativa"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <CreditCard className="h-4 w-4 text-primary" />
              Minha Conta
            </CardTitle>
            <CardDescription>Dados do usuário logado</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Nome</span>
              <span className="text-sm font-medium">{user?.nome ?? "—"}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">E-mail</span>
              <span className="text-sm text-muted-foreground">{user?.email ?? "—"}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Perfil</span>
              <Badge variant="outline">{papelLabels[empresaAtual?.papel ?? ""] ?? empresaAtual?.papel ?? "—"}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {canConvidar && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <UserPlus className="h-4 w-4 text-primary" />
              Convidar Funcionário
            </CardTitle>
            <CardDescription>Envie um convite para um novo membro da equipe</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 space-y-1">
                <Label className="text-xs text-muted-foreground">E-mail</Label>
                <Input
                  type="email"
                  placeholder="email@exemplo.com"
                  value={conviteEmail}
                  onChange={(e) => setConviteEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleConvidar()}
                />
              </div>
              <div className="w-full sm:w-44 space-y-1">
                <Label className="text-xs text-muted-foreground">Papel</Label>
                <Select value={convitePapel} onValueChange={setConvitePapel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAPEIS.map((p) => (
                      <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button onClick={handleConvidar} disabled={enviando} className="w-full sm:w-auto">
                  {enviando && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Convidar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <Users className="h-4 w-4 text-primary" />
            Equipe
          </CardTitle>
          <CardDescription>Funcionários vinculados à empresa</CardDescription>
        </CardHeader>
        <CardContent>
          {funcionarios.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-6">Nenhum funcionário encontrado</p>
          ) : (
            <div className="space-y-2">
              {funcionarios.map((item) => (
                <div key={item.funcionario.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-xs font-medium text-primary">
                        {item.funcionario.nome[0]?.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{item.funcionario.nome}</p>
                      <p className="text-xs text-muted-foreground">{item.funcionario.email}</p>
                    </div>
                  </div>
                  <Badge variant="outline">{papelLabels[item.papel] ?? item.papel}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Configuracoes;
