import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, Clock, CheckCircle, Loader2, Gift, Phone } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { agendamentosApi, clientesApi, servicosApi } from "@/lib/api";
import { RevenueChart, AppointmentsChart } from "@/components/charts/dashboard-charts";
import { useAniversariantes } from "@/hooks/useApi";
import type { Agendamento } from "@/lib/api";

interface DashboardStats {
  agendamentosHoje: number;
  totalClientes: number;
  totalServicos: number;
  agendamentosAgendados: number;
}

function formatHora(iso: string) {
  return iso?.substring(11, 16) ?? "--";
}

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [proximosAgendamentos, setProximosAgendamentos] = useState<Agendamento[]>([]);
  const [loading, setLoading] = useState(true);
  const mesAtual = new Date().getMonth() + 1;
  const { aniversariantes, loading: loadingAniv } = useAniversariantes(mesAtual);

  useEffect(() => {
    const hoje = format(new Date(), "yyyy-MM-dd");

    Promise.all([
      agendamentosApi.list({ data: hoje, limit: 50 }),
      agendamentosApi.list({ limit: 10 }),
      clientesApi.list({ limit: 1 }),
      servicosApi.list({ limit: 1 }),
    ])
      .then(([hoje_res, todos_res, clientes_res, servicos_res]) => {
        setStats({
          agendamentosHoje: hoje_res.total,
          totalClientes: clientes_res.total,
          totalServicos: servicos_res.total,
          agendamentosAgendados: todos_res.data.filter((a) => a.status === "AGENDADO").length,
        });
        const proximos = hoje_res.data
          .filter((a) => a.status === "AGENDADO")
          .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))
          .slice(0, 5);
        setProximosAgendamentos(proximos);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const statsData = [
    {
      title: "Agendamentos Hoje",
      value: stats?.agendamentosHoje ?? 0,
      sub: "no dia atual",
      icon: Calendar,
    },
    {
      title: "Clientes Cadastrados",
      value: stats?.totalClientes ?? 0,
      sub: "total registrado",
      icon: Users,
    },
    {
      title: "Serviços Ativos",
      value: stats?.totalServicos ?? 0,
      sub: "disponíveis",
      icon: CheckCircle,
    },
    {
      title: "Agendados",
      value: stats?.agendamentosAgendados ?? 0,
      sub: "com agendamento",
      icon: Clock,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-semibold text-foreground mt-1">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
                </div>
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Clock className="h-4 w-4 text-primary" />
              Próximos Agendamentos Hoje
            </CardTitle>
          </CardHeader>
          <CardContent>
            {proximosAgendamentos.length === 0 ? (
              <p className="text-center text-muted-foreground py-8 text-sm">
                Nenhum agendamento para hoje
              </p>
            ) : (
              <div className="space-y-3">
                {proximosAgendamentos.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg"
                  >
                    <div className="w-14 text-center">
                      <span className="text-sm font-medium text-foreground">{formatHora(apt.horaInicio)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-foreground truncate">
                        {apt.pedido?.cliente?.nome ?? "—"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {apt.pedido?.servicos?.map((s) => s.servico.nome).join(", ") ?? "—"}
                      </p>
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                      {apt.sala?.nome ?? "—"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Resumo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Agendamentos hoje</span>
                <span className="font-semibold text-foreground">{stats?.agendamentosHoje ?? 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Total de clientes</span>
                <span className="font-semibold text-foreground">{stats?.totalClientes ?? 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Serviços cadastrados</span>
                <span className="font-semibold text-foreground">{stats?.totalServicos ?? 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Com agendamento ativo</span>
                <span className="font-semibold text-primary">{stats?.agendamentosAgendados ?? 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Aniversariantes do mês */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <Gift className="h-4 w-4 text-primary" />
            Aniversariantes de {format(new Date(), "MMMM", { locale: ptBR }).replace(/^\w/, (c) => c.toUpperCase())}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingAniv ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          ) : aniversariantes.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-6">
              Nenhum aniversariante este mês
            </p>
          ) : (
            <div className="space-y-2">
              {aniversariantes.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                >
                  <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-semibold text-primary">
                      {a.nome.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{a.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(parseISO(a.dataNascimento), "dd/MM", { locale: ptBR })}
                    </p>
                  </div>
                  <a
                    href={`tel:${a.telefone}`}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{a.telefone}</span>
                  </a>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
