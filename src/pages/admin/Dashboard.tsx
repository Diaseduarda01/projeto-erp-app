import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, MessageSquare, TrendingUp, Clock, CheckCircle, Loader2 } from "lucide-react";
import { useDashboardStats, useUpcomingAppointments } from "@/hooks/useApi";

const Dashboard = () => {
  const { data: stats, loading: statsLoading } = useDashboardStats();
  const { data: upcomingAppointments, loading: appointmentsLoading } = useUpcomingAppointments();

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
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-serif font-medium text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Bem-vinda de volta! Aqui está o resumo de hoje.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat) => (
          <Card key={stat.title} className="shadow-card hover:shadow-elegant transition-shadow">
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
        ))}
      </div>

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
              <div className="flex items-center justify-center h-32">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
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
    </div>
  );
};

export default Dashboard;
