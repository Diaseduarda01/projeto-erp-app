import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Building2, Users, Calendar, ToggleLeft, ToggleRight, Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { platformAdminApi, authApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const Empresas = () => {
  const { toast } = useToast();
  const { login: _login, trocarEmpresa } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [impersonating, setImpersonating] = useState<string | null>(null);

  const { data: empresas = [], isLoading } = useQuery({
    queryKey: ["platform-admin", "empresas"],
    queryFn: () => platformAdminApi.listEmpresas(),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, ativo }: { id: string; ativo: boolean }) => platformAdminApi.toggleAtivo(id, ativo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["platform-admin", "empresas"] });
    },
    onError: (err: any) => {
      toast({ title: "Erro", description: err?.message, variant: "destructive" });
    },
  });

  const handleImpersonar = async (empresaId: string, empresaNome: string) => {
    setImpersonating(empresaId);
    try {
      const data = await authApi.impersonar(empresaId);
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('empresaAtual', JSON.stringify(data.empresaAtual));
      toast({ title: `Acessando ${empresaNome}` });
      navigate("/admin");
    } catch (err: any) {
      toast({ title: "Erro", description: err?.message, variant: "destructive" });
    } finally {
      setImpersonating(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Empresas</h1>
        <p className="text-muted-foreground mt-1">{empresas.length} empresa{empresas.length !== 1 ? "s" : ""} cadastrada{empresas.length !== 1 ? "s" : ""}</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-4">
          {empresas.map((emp) => (
            <div
              key={emp.id}
              className="bg-card border border-border rounded-lg p-4 flex items-center gap-4"
            >
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Building2 className="h-5 w-5 text-primary" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground truncate">{emp.nome}</h3>
                  <Badge variant={emp.ativo ? "default" : "secondary"}>
                    {emp.ativo ? "Ativa" : "Inativa"}
                  </Badge>
                  <Badge variant="outline" className="text-xs">{emp.plano}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">/{emp.slug}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {emp._count.funcionarios} funcionário{emp._count.funcionarios !== 1 ? "s" : ""}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {emp._count.clientes} cliente{emp._count.clientes !== 1 ? "s" : ""}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {emp._count.agendamentos} agendamento{emp._count.agendamentos !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleImpersonar(emp.id, emp.nome)}
                  disabled={!emp.ativo || impersonating === emp.id}
                  title="Acessar como admin"
                >
                  {impersonating === emp.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <LogIn className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleMutation.mutate({ id: emp.id, ativo: !emp.ativo })}
                  disabled={toggleMutation.isPending}
                  title={emp.ativo ? "Desativar empresa" : "Ativar empresa"}
                >
                  {emp.ativo ? (
                    <ToggleRight className="h-5 w-5 text-green-500" />
                  ) : (
                    <ToggleLeft className="h-5 w-5 text-muted-foreground" />
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Empresas;
