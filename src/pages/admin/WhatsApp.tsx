import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MessageSquare,
  Users,
  Clock,
  AlertCircle,
  CheckCircle,
  Phone,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

const kpis = [
  { title: "Contatos em Fluxo", value: "45", icon: Users, color: "text-blue-500" },
  { title: "Atendimento Humano", value: "8", icon: AlertCircle, color: "text-yellow-500" },
  { title: "Conversas Ativas", value: "23", icon: MessageSquare, color: "text-green-500" },
  { title: "Finalizados Hoje", value: "15", icon: CheckCircle, color: "text-primary" },
];

const mockContacts = [
  {
    id: 1,
    name: "Maria Silva",
    phone: "(11) 99999-1111",
    status: "ativo",
    stage: "Agendamento",
    lastMessage: "2 min",
    unread: 2,
  },
  {
    id: 2,
    name: "Ana Costa",
    phone: "(11) 99999-2222",
    status: "humano",
    stage: "Atendimento Humano",
    lastMessage: "5 min",
    unread: 1,
  },
  {
    id: 3,
    name: "Juliana Santos",
    phone: "(11) 99999-3333",
    status: "aguardando",
    stage: "Confirmação",
    lastMessage: "15 min",
    unread: 0,
  },
  {
    id: 4,
    name: "Carla Oliveira",
    phone: "(11) 99999-4444",
    status: "ativo",
    stage: "Boas-vindas",
    lastMessage: "30 min",
    unread: 0,
  },
  {
    id: 5,
    name: "Patricia Lima",
    phone: "(11) 99999-5555",
    status: "finalizado",
    stage: "Agendamento Confirmado",
    lastMessage: "1h",
    unread: 0,
  },
];

const WhatsApp = () => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "ativo":
        return "bg-green-100 text-green-700";
      case "humano":
        return "bg-yellow-100 text-yellow-700";
      case "aguardando":
        return "bg-blue-100 text-blue-700";
      case "finalizado":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "ativo":
        return "Ativo";
      case "humano":
        return "Atendimento Humano";
      case "aguardando":
        return "Aguardando";
      case "finalizado":
        return "Finalizado";
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-medium text-foreground">WhatsApp</h1>
          <p className="text-muted-foreground mt-1">
            Painel de gestão de contatos via API Evolution
          </p>
        </div>

        <Button variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Atualizar
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.title} className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                  <kpi.icon className={cn("h-6 w-6", kpi.color)} />
                </div>
                <div>
                  <p className="text-2xl font-serif font-medium text-foreground">{kpi.value}</p>
                  <p className="text-sm text-muted-foreground">{kpi.title}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Contacts List */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="font-serif">Contatos Ativos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockContacts.map((contact) => (
              <div
                key={contact.id}
                className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors cursor-pointer"
              >
                <div className="relative">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-lg font-medium text-primary">
                      {contact.name.charAt(0)}
                    </span>
                  </div>
                  {contact.unread > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                      {contact.unread}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-foreground truncate">{contact.name}</p>
                    <Badge className={cn("text-xs", getStatusColor(contact.status))}>
                      {getStatusLabel(contact.status)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-3 w-3" />
                    <span>{contact.phone}</span>
                    <span>•</span>
                    <span>{contact.stage}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{contact.lastMessage}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* API Status */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="font-serif">Status da Integração</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            <div>
              <p className="font-medium text-green-700">API Evolution Conectada</p>
              <p className="text-sm text-green-600">
                Última sincronização: há 2 minutos
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WhatsApp;
