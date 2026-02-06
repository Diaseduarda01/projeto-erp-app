import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, MessageSquare, TrendingUp, Clock, CheckCircle } from "lucide-react";
import { useDashboardStats, useUpcomingAppointments } from "@/hooks/useApi";
import { DashboardSkeleton } from "@/components/ui/skeleton-cards";
import { RevenueChart, AppointmentsChart, ServiceDistributionChart } from "@/components/charts/dashboard-charts";
import { FadeInUp, StaggerContainer, StaggerItem, HoverCard } from "@/components/animations/motion-components";
import { PeriodFilter, PeriodOption, getDateRange } from "@/components/filters/period-filter";

// Dados mockados para gráficos (depois virão da API)
const revenueData = [
  { name: "Seg", value: 1200 },
  { name: "Ter", value: 1800 },
  { name: "Qua", value: 1400 },
  { name: "Qui", value: 2200 },
  { name: "Sex", value: 2800 },
  { name: "Sáb", value: 3200 },
  { name: "Dom", value: 800 },
];

const appointmentsData = [
  { name: "Seg", value: 8 },
  { name: "Ter", value: 12 },
  { name: "Qua", value: 10 },
  { name: "Qui", value: 15 },
  { name: "Sex", value: 18 },
  { name: "Sáb", value: 22 },
  { name: "Dom", value: 5 },
];

const servicesData = [
  { name: "Facial", value: 35 },
  { name: "Massagem", value: 28 },
  { name: "Corporal", value: 20 },
  { name: "Manicure", value: 12 },
  { name: "Outros", value: 5 },
];

const Dashboard = () => {
  const { data: stats, loading: statsLoading } = useDashboardStats();
  const { data: upcomingAppointments, loading: appointmentsLoading } = useUpcomingAppointments();
  const [period, setPeriod] = useState<PeriodOption>("7days");
  const [dateRange, setDateRange] = useState(getDateRange("7days"));

  const handlePeriodChange = (newPeriod: PeriodOption, newDateRange: { from: Date; to: Date }) => {
    setPeriod(newPeriod);
    setDateRange(newDateRange);
    // Aqui você pode fazer refetch dos dados com o novo período
    console.log("Período alterado:", newPeriod, newDateRange);
  };

  const statsData = [
    {
      title: "Agendamentos Hoje",
      value: stats?.appointmentsToday ?? 0,
      change: `${stats?.pendingAppointments ?? 0} pendentes`,
      icon: Calendar,
      color: "text-primary",
    },
    {
      title: "Clientes Cadastrados",
      value: stats?.totalClients ?? 0,
      change: "Total registrado",
      icon: Users,
      color: "text-primary",
    },
    {
      title: "Conversas Ativas",
      value: stats?.activeConversations ?? 0,
      change: "No WhatsApp",
      icon: MessageSquare,
      color: "text-primary",
    },
    {
      title: "Taxa de Confirmação",
      value: `${stats?.confirmationRate ?? 0}%`,
      change: `${stats?.completedToday ?? 0} realizados hoje`,
      icon: TrendingUp,
      color: "text-primary",
    },
  ];

  const recentActivity = [
    { action: "Novo agendamento", description: "Maria Silva agendou Limpeza de Pele", time: "5 min" },
    { action: "Confirmação", description: "Ana Costa confirmou agendamento", time: "15 min" },
    { action: "Nova cliente", description: "Fernanda Rocha se cadastrou", time: "1h" },
    { action: "Campanha enviada", description: "Promoção de Verão enviada para 45 clientes", time: "2h" },
  ];

  if (statsLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <FadeInUp>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-medium text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Bem-vinda de volta! Aqui está o resumo de hoje.
            </p>
          </div>
          <PeriodFilter value={period} onChange={handlePeriodChange} />
        </div>
      </FadeInUp>

      {/* Stats Grid */}
      <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat) => (
          <StaggerItem key={stat.title}>
            <HoverCard>
              <Card className="shadow-card hover:shadow-elegant transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-3xl font-serif font-medium text-foreground mt-1">
                        {stat.value}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                    </div>
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <stat.icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </HoverCard>
          </StaggerItem>
        ))}
      </StaggerContainer>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-serif">
              <Clock className="h-5 w-5 text-primary" />
              Próximos Agendamentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {appointmentsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg animate-pulse">
                    <div className="w-16 h-5 bg-muted rounded" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-32" />
                      <div className="h-3 bg-muted rounded w-24" />
                    </div>
                    <div className="h-4 bg-muted rounded w-12" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingAppointments && upcomingAppointments.length > 0 ? (
                  upcomingAppointments.slice(0, 5).map((apt) => (
                    <div
                      key={apt.id}
                      className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                    >
                      <div className="w-16 text-center">
                        <span className="text-sm font-medium text-foreground">{apt.time}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{apt.clientName}</p>
                        <p className="text-sm text-muted-foreground truncate">{apt.serviceName}</p>
                      </div>
                      <div className="text-sm text-muted-foreground">{apt.room}</div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhum agendamento para hoje
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-serif">
              <CheckCircle className="h-5 w-5 text-primary" />
              Atividade Recente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 p-3 bg-muted/50 rounded-lg"
                >
                  <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{activity.action}</p>
                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {activity.time}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart 
          data={revenueData} 
          title="Faturamento Semanal" 
          description="Receita dos últimos 7 dias"
        />
        <AppointmentsChart 
          data={appointmentsData} 
          title="Agendamentos por Dia" 
          description="Total de agendamentos na semana"
        />
      </div>

      {/* Services Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ServiceDistributionChart 
          data={servicesData} 
          title="Serviços Mais Procurados" 
          description="Distribuição de agendamentos por categoria"
        />
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-xl font-serif">Resumo do Mês</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-muted-foreground">Agendamentos realizados</span>
                <span className="font-semibold text-foreground">127</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-muted-foreground">Novos clientes</span>
                <span className="font-semibold text-foreground">18</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-muted-foreground">Faturamento total</span>
                <span className="font-semibold text-primary">R$ 12.450</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-muted-foreground">Taxa de confirmação</span>
                <span className="font-semibold text-green-600">94%</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span className="text-muted-foreground">Ticket médio</span>
                <span className="font-semibold text-foreground">R$ 98,00</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
