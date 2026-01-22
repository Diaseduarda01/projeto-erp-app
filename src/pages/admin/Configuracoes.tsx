import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Save, Bell, MessageSquare, Clock, Shield } from "lucide-react";

const Configuracoes = () => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-serif font-medium text-foreground">Configurações</h1>
        <p className="text-muted-foreground mt-1">
          Gerencie as configurações do sistema
        </p>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Configurações Gerais
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Nome da Clínica</Label>
              <Input defaultValue="Musa SPA" />
            </div>
            <div className="space-y-2">
              <Label>Telefone Principal</Label>
              <Input defaultValue="(11) 99999-9999" />
            </div>
            <div className="space-y-2">
              <Label>E-mail</Label>
              <Input defaultValue="contato@musasp.com.br" />
            </div>
            <div className="space-y-2">
              <Label>Endereço</Label>
              <Input defaultValue="Alameda Rio Negro, 1000 - Alphaville" />
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Notificações
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Novo agendamento</p>
                <p className="text-sm text-muted-foreground">
                  Receber notificação de novos agendamentos
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Confirmação de cliente</p>
                <p className="text-sm text-muted-foreground">
                  Quando cliente confirma pelo WhatsApp
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Atendimento humano</p>
                <p className="text-sm text-muted-foreground">
                  Quando cliente solicita atendimento
                </p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* WhatsApp Settings */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Integração WhatsApp
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>URL da API Evolution</Label>
              <Input placeholder="https://api.evolution.com" />
            </div>
            <div className="space-y-2">
              <Label>API Key</Label>
              <Input type="password" placeholder="••••••••••••" />
            </div>
            <div className="space-y-2">
              <Label>Instância</Label>
              <Input placeholder="musasp" />
            </div>
            <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span className="text-sm text-green-700">Conexão ativa</span>
            </div>
          </CardContent>
        </Card>

        {/* Automation Settings */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Automações
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Lembrete de agendamento</p>
                <p className="text-sm text-muted-foreground">
                  Enviar lembrete 24h antes
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Confirmação automática</p>
                <p className="text-sm text-muted-foreground">
                  Atualizar status ao confirmar
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Mensagem pós-atendimento</p>
                <p className="text-sm text-muted-foreground">
                  Enviar agradecimento após visita
                </p>
              </div>
              <Switch />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button variant="gold" size="lg">
          <Save className="mr-2 h-4 w-4" />
          Salvar Configurações
        </Button>
      </div>
    </div>
  );
};

export default Configuracoes;
