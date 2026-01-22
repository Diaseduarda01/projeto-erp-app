import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, MessageSquare, TrendingUp, Clock, CheckCircle } from "lucide-react";

const stats = [
  {
    title: "Agendamentos Hoje",
    value: "8",
    change: "+2 desde ontem",
    icon: Calendar,
    color: "text-primary",
  },
  {
    title: "Clientes Cadastrados",
    value: "156",
    change: "+12 este mês",
    icon: Users,
    color: "text-primary",
  },
  {
    title: "Mensagens Ativas",
    value: "23",
    change: "5 aguardando",
    icon: MessageSquare,
    color: "text-primary",
  },
  {
    title: "Taxa de Confirmação",
    value: "94%",
    change: "+3% este mês",
    icon: TrendingUp,
    color: "text-primary",
  },
];

const upcomingAppointments = [
  { time: "09:00", client: "Maria Silva", service: "Limpeza de Pele", room: "Sala 1" },
  { time: "10:30", client: "Ana Costa", service: "Detox Facial", room: "Sala 2" },
  { time: "11:00", client: "Juliana Santos", service: "Massagem Relaxante", room: "Sala 1" },
  { time: "14:00", client: "Carla Oliveira", service: "Limpeza de Pele", room: "Sala 2" },
  { time: "15:30", client: "Patricia Lima", service: "Massagem Modeladora", room: "Sala 1" },
];

const recentActivity = [
  { action: "Novo agendamento", description: "Maria Silva agendou Limpeza de Pele", time: "5 min" },
  { action: "Confirmação", description: "Ana Costa confirmou agendamento", time: "15 min" },
  { action: "Nova cliente", description: "Fernanda Rocha se cadastrou", time: "1h" },
  { action: "Campanha enviada", description: "Promoção de Verão enviada para 45 clientes", time: "2h" },
];

const Dashboard = () => {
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
        {stats.map((stat) => (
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
            <div className="space-y-4">
              {upcomingAppointments.map((apt, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="w-16 text-center">
                    <span className="text-sm font-medium text-foreground">{apt.time}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{apt.client}</p>
                    <p className="text-xs text-muted-foreground">{apt.service}</p>
                  </div>
                  <div className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">
                    {apt.room}
                  </div>
                </div>
              ))}
            </div>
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
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.description}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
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
