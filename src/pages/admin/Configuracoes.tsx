import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Loader2, Building, Users, CreditCard, UserPlus, Clock, Ban, Save, Trash2 } from "lucide-react";
import { useEmpresa, useHorarioFuncionamento, usePoliticaCancelamento } from "@/hooks/useApi";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const DIAS_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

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

function HorarioDiaRow({
  dia, diaSemana, ativo, horaAbertura, horaFechamento, onToggle, onSave,
}: {
  dia: string;
  diaSemana: number;
  ativo: boolean;
  horaAbertura: string;
  horaFechamento: string;
  onToggle: (v: boolean) => void;
  onSave: (ab: string, fch: string) => void;
}) {
  const [ab, setAb] = useState(horaAbertura);
  const [fch, setFch] = useState(horaFechamento);

  return (
    <div className="flex flex-wrap items-center gap-3 p-3 bg-muted/40 rounded-lg">
      <Switch checked={ativo} onCheckedChange={onToggle} />
      <span className="text-sm font-medium w-20">{dia}</span>
      {ativo && (
        <>
          <Input type="time" value={ab} onChange={(e) => setAb(e.target.value)} className="w-32 h-8 text-sm" />
          <span className="text-muted-foreground text-sm">até</span>
          <Input type="time" value={fch} onChange={(e) => setFch(e.target.value)} className="w-32 h-8 text-sm" />
          <Button size="sm" variant="outline" onClick={() => onSave(ab, fch)}>
            <Save className="h-3.5 w-3.5" />
          </Button>
        </>
      )}
      {!ativo && <span className="text-sm text-muted-foreground">Fechado</span>}
    </div>
  );
}

const Configuracoes = () => {
  const { empresa, funcionarios, loading, convidar } = useEmpresa();
  const { horarios, upsert: upsertHorario, remove: removeHorario } = useHorarioFuncionamento();
  const { politica, upsert: upsertPolitica, remove: removePolitica } = usePoliticaCancelamento();
  const { user, empresa: empresaAtual } = useAuth();
  const { toast } = useToast();

  const [conviteEmail, setConviteEmail] = useState("");
  const [convitePapel, setConvitePapel] = useState("ATENDENTE");
  const [enviando, setEnviando] = useState(false);

  const [prazoHoras, setPrazoHoras] = useState(String(politica?.prazoMinimoHoras ?? ""));
  const [multaPerc, setMultaPerc] = useState(String(politica?.multaPercentual ?? ""));
  const [savingPolitica, setSavingPolitica] = useState(false);

  const canConvidar = empresaAtual?.papel === "ADMIN" || empresaAtual?.papel === "GERENTE";

  const handleToggleHorario = async (diaSemana: number, ativo: boolean, horarioAtual?: { horaAbertura: string; horaFechamento: string }) => {
    try {
      if (!ativo) {
        await removeHorario(diaSemana);
      } else {
        await upsertHorario(diaSemana, {
          horaAbertura: horarioAtual?.horaAbertura ?? "08:00",
          horaFechamento: horarioAtual?.horaFechamento ?? "18:00",
          ativo: true,
        });
      }
    } catch {
      toast({ title: "Erro ao atualizar horário", variant: "destructive" });
    }
  };

  const handleSaveHorario = async (diaSemana: number, horaAbertura: string, horaFechamento: string) => {
    try {
      await upsertHorario(diaSemana, { horaAbertura, horaFechamento, ativo: true });
      toast({ title: "Horário salvo" });
    } catch {
      toast({ title: "Erro ao salvar horário", variant: "destructive" });
    }
  };

  const handleSavePolitica = async () => {
    const prazo = parseInt(prazoHoras, 10);
    if (isNaN(prazo) || prazo < 0) {
      toast({ title: "Erro", description: "Prazo mínimo inválido.", variant: "destructive" });
      return;
    }
    setSavingPolitica(true);
    try {
      await upsertPolitica({
        prazoMinimoHoras: prazo,
        multaPercentual: multaPerc ? parseFloat(multaPerc) : undefined,
      });
      toast({ title: "Política salva" });
    } catch {
      toast({ title: "Erro ao salvar política", variant: "destructive" });
    } finally {
      setSavingPolitica(false);
    }
  };

  const handleRemovePolitica = async () => {
    try {
      await removePolitica();
      setPrazoHoras("");
      setMultaPerc("");
      toast({ title: "Política removida" });
    } catch {
      toast({ title: "Erro ao remover política", variant: "destructive" });
    }
  };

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
            <Clock className="h-4 w-4 text-primary" />
            Horário de Funcionamento
          </CardTitle>
          <CardDescription>Configure os dias e horários de atendimento da empresa</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {DIAS_SEMANA.map((dia, diaSemana) => {
              const horario = horarios.find((h) => h.diaSemana === diaSemana);
              const ativo = !!horario;
              return (
                <HorarioDiaRow
                  key={diaSemana}
                  dia={dia}
                  diaSemana={diaSemana}
                  ativo={ativo}
                  horaAbertura={horario?.horaAbertura ?? "08:00"}
                  horaFechamento={horario?.horaFechamento ?? "18:00"}
                  onToggle={(v) => handleToggleHorario(diaSemana, v, horario)}
                  onSave={(ab, fch) => handleSaveHorario(diaSemana, ab, fch)}
                />
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <Ban className="h-4 w-4 text-primary" />
            Política de Cancelamento
          </CardTitle>
          <CardDescription>Defina regras para cancelamentos de agendamentos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Prazo mínimo para cancelar (horas)</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="Ex: 24"
                  value={prazoHoras}
                  onChange={(e) => setPrazoHoras(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Multa por cancelamento tardio (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  placeholder="Ex: 50 (opcional)"
                  value={multaPerc}
                  onChange={(e) => setMultaPerc(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSavePolitica} disabled={savingPolitica}>
                {savingPolitica && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                <Save className="h-4 w-4 mr-2" />
                Salvar Política
              </Button>
              {politica && (
                <Button variant="outline" className="text-destructive" onClick={handleRemovePolitica}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remover
                </Button>
              )}
            </div>
            {politica && (
              <p className="text-xs text-muted-foreground">
                Atual: cancelamento com no mínimo {politica.prazoMinimoHoras}h de antecedência
                {politica.multaPercentual ? `, multa de ${politica.multaPercentual}%` : ""}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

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
