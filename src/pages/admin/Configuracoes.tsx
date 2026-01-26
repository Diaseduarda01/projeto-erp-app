import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Settings, Bell, MessageSquare, Clock, Palette, Save, Loader2, Building, Phone, Mail } from "lucide-react";
import { useConfigurations } from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";

const Configuracoes = () => {
  const { configurations, loading, saveConfiguration } = useConfigurations();
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const [businessConfig, setBusinessConfig] = useState({
    businessName: "Musa Spa & Estética",
    phone: "(11) 99999-9999",
    email: "contato@musaspa.com.br",
    address: "Rua das Flores, 123 - São Paulo, SP",
    workingHours: "Seg-Sex: 9h-20h | Sab: 9h-18h",
  });

  const [notificationConfig, setNotificationConfig] = useState({
    reminderEnabled: true,
    reminderHours: 24,
    confirmationEnabled: true,
    birthdayEnabled: true,
    birthdayMessage: "Feliz aniversário, {nome}! 🎂 O Musa Spa deseja um dia maravilhoso. Aproveite 15% de desconto em qualquer serviço neste mês especial!",
  });

  const [whatsappConfig, setWhatsappConfig] = useState({
    autoReply: true,
    autoReplyMessage: "Olá! Obrigada por entrar em contato com o Musa Spa. Responderemos em breve. ✨",
    welcomeMessage: "Bem-vinda ao Musa Spa! Como podemos ajudá-la hoje?",
    businessHoursOnly: false,
  });

  const [appointmentConfig, setAppointmentConfig] = useState({
    slotDuration: 30,
    maxAdvanceDays: 30,
    minAdvanceHours: 2,
    allowCancellation: true,
    cancellationHours: 24,
  });

  useEffect(() => {
    if (configurations) {
      const findValue = (key: string) => configurations.find(c => c.key === key)?.value || "";
      
      if (findValue("businessName")) {
        setBusinessConfig({
          businessName: findValue("businessName") || businessConfig.businessName,
          phone: findValue("phone") || businessConfig.phone,
          email: findValue("email") || businessConfig.email,
          address: findValue("address") || businessConfig.address,
          workingHours: findValue("workingHours") || businessConfig.workingHours,
        });
      }
      
      if (findValue("reminderEnabled")) {
        setNotificationConfig({
          reminderEnabled: findValue("reminderEnabled") === "true",
          reminderHours: parseInt(findValue("reminderHours")) || 24,
          confirmationEnabled: findValue("confirmationEnabled") !== "false",
          birthdayEnabled: findValue("birthdayEnabled") !== "false",
          birthdayMessage: findValue("birthdayMessage") || notificationConfig.birthdayMessage,
        });
      }

      if (findValue("autoReply")) {
        setWhatsappConfig({
          autoReply: findValue("autoReply") !== "false",
          autoReplyMessage: findValue("autoReplyMessage") || whatsappConfig.autoReplyMessage,
          welcomeMessage: findValue("welcomeMessage") || whatsappConfig.welcomeMessage,
          businessHoursOnly: findValue("businessHoursOnly") === "true",
        });
      }
    }
  }, [configurations]);

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const allConfigs = [
        ...Object.entries(businessConfig).map(([key, value]) => ({ key, value: String(value) })),
        ...Object.entries(notificationConfig).map(([key, value]) => ({ key, value: String(value) })),
        ...Object.entries(whatsappConfig).map(([key, value]) => ({ key, value: String(value) })),
        ...Object.entries(appointmentConfig).map(([key, value]) => ({ key, value: String(value) })),
      ];
      
      for (const config of allConfigs) {
        await saveConfiguration(config.key, config.value);
      }
      
      toast({ title: "Configurações salvas", description: "Todas as configurações foram atualizadas." });
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível salvar.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-medium text-foreground">Configurações</h1>
          <p className="text-muted-foreground mt-1">Personalize o funcionamento do sistema</p>
        </div>
        <Button variant="gold" onClick={handleSaveAll} disabled={saving}>
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Salvar Tudo
        </Button>
      </div>

      <Tabs defaultValue="business" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-flex">
          <TabsTrigger value="business" className="gap-2"><Building className="h-4 w-4 hidden sm:block" />Empresa</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2"><Bell className="h-4 w-4 hidden sm:block" />Notificações</TabsTrigger>
          <TabsTrigger value="whatsapp" className="gap-2"><MessageSquare className="h-4 w-4 hidden sm:block" />WhatsApp</TabsTrigger>
          <TabsTrigger value="appointments" className="gap-2"><Clock className="h-4 w-4 hidden sm:block" />Agendamentos</TabsTrigger>
        </TabsList>

        <TabsContent value="business">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2"><Building className="h-5 w-5" />Dados da Empresa</CardTitle>
              <CardDescription>Informações básicas do seu negócio</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nome do Estabelecimento</Label>
                  <Input value={businessConfig.businessName} onChange={(e) => setBusinessConfig({ ...businessConfig, businessName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Telefone</Label>
                  <Input value={businessConfig.phone} onChange={(e) => setBusinessConfig({ ...businessConfig, phone: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>E-mail</Label>
                  <Input type="email" value={businessConfig.email} onChange={(e) => setBusinessConfig({ ...businessConfig, email: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Horário de Funcionamento</Label>
                  <Input value={businessConfig.workingHours} onChange={(e) => setBusinessConfig({ ...businessConfig, workingHours: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Endereço</Label>
                <Input value={businessConfig.address} onChange={(e) => setBusinessConfig({ ...businessConfig, address: e.target.value })} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2"><Bell className="h-5 w-5" />Notificações Automáticas</CardTitle>
              <CardDescription>Configure lembretes e mensagens automáticas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Lembrete de Agendamento</p>
                  <p className="text-sm text-muted-foreground">Enviar lembrete antes do horário marcado</p>
                </div>
                <div className="flex items-center gap-4">
                  <Select value={String(notificationConfig.reminderHours)} onValueChange={(v) => setNotificationConfig({ ...notificationConfig, reminderHours: parseInt(v) })}>
                    <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">2h antes</SelectItem>
                      <SelectItem value="12">12h antes</SelectItem>
                      <SelectItem value="24">24h antes</SelectItem>
                      <SelectItem value="48">48h antes</SelectItem>
                    </SelectContent>
                  </Select>
                  <Switch checked={notificationConfig.reminderEnabled} onCheckedChange={(v) => setNotificationConfig({ ...notificationConfig, reminderEnabled: v })} />
                </div>
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Confirmação de Agendamento</p>
                  <p className="text-sm text-muted-foreground">Enviar confirmação ao criar agendamento</p>
                </div>
                <Switch checked={notificationConfig.confirmationEnabled} onCheckedChange={(v) => setNotificationConfig({ ...notificationConfig, confirmationEnabled: v })} />
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Aniversariantes</p>
                  <p className="text-sm text-muted-foreground">Parabenizar clientes automaticamente</p>
                </div>
                <Switch checked={notificationConfig.birthdayEnabled} onCheckedChange={(v) => setNotificationConfig({ ...notificationConfig, birthdayEnabled: v })} />
              </div>
              {notificationConfig.birthdayEnabled && (
                <div className="space-y-2">
                  <Label>Mensagem de Aniversário</Label>
                  <Textarea value={notificationConfig.birthdayMessage} onChange={(e) => setNotificationConfig({ ...notificationConfig, birthdayMessage: e.target.value })} rows={3} />
                  <p className="text-xs text-muted-foreground">Use {"{nome}"} para incluir o nome do cliente</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="whatsapp">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2"><MessageSquare className="h-5 w-5" />Configurações do WhatsApp</CardTitle>
              <CardDescription>Personalize as mensagens automáticas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Resposta Automática</p>
                  <p className="text-sm text-muted-foreground">Responder automaticamente novas mensagens</p>
                </div>
                <Switch checked={whatsappConfig.autoReply} onCheckedChange={(v) => setWhatsappConfig({ ...whatsappConfig, autoReply: v })} />
              </div>
              {whatsappConfig.autoReply && (
                <div className="space-y-2">
                  <Label>Mensagem de Resposta Automática</Label>
                  <Textarea value={whatsappConfig.autoReplyMessage} onChange={(e) => setWhatsappConfig({ ...whatsappConfig, autoReplyMessage: e.target.value })} rows={3} />
                </div>
              )}
              <div className="space-y-2">
                <Label>Mensagem de Boas-vindas</Label>
                <Textarea value={whatsappConfig.welcomeMessage} onChange={(e) => setWhatsappConfig({ ...whatsappConfig, welcomeMessage: e.target.value })} rows={2} />
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Apenas Horário Comercial</p>
                  <p className="text-sm text-muted-foreground">Enviar apenas durante horário de funcionamento</p>
                </div>
                <Switch checked={whatsappConfig.businessHoursOnly} onCheckedChange={(v) => setWhatsappConfig({ ...whatsappConfig, businessHoursOnly: v })} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appointments">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2"><Clock className="h-5 w-5" />Regras de Agendamento</CardTitle>
              <CardDescription>Configure as regras para agendamentos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Duração do Slot (minutos)</Label>
                  <Select value={String(appointmentConfig.slotDuration)} onValueChange={(v) => setAppointmentConfig({ ...appointmentConfig, slotDuration: parseInt(v) })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutos</SelectItem>
                      <SelectItem value="30">30 minutos</SelectItem>
                      <SelectItem value="60">60 minutos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Máximo de Antecedência (dias)</Label>
                  <Input type="number" value={appointmentConfig.maxAdvanceDays} onChange={(e) => setAppointmentConfig({ ...appointmentConfig, maxAdvanceDays: parseInt(e.target.value) })} />
                </div>
                <div className="space-y-2">
                  <Label>Mínimo de Antecedência (horas)</Label>
                  <Input type="number" value={appointmentConfig.minAdvanceHours} onChange={(e) => setAppointmentConfig({ ...appointmentConfig, minAdvanceHours: parseInt(e.target.value) })} />
                </div>
                <div className="space-y-2">
                  <Label>Cancelamento Antecipado (horas)</Label>
                  <Input type="number" value={appointmentConfig.cancellationHours} onChange={(e) => setAppointmentConfig({ ...appointmentConfig, cancellationHours: parseInt(e.target.value) })} disabled={!appointmentConfig.allowCancellation} />
                </div>
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Permitir Cancelamento</p>
                  <p className="text-sm text-muted-foreground">Clientes podem cancelar agendamentos</p>
                </div>
                <Switch checked={appointmentConfig.allowCancellation} onCheckedChange={(v) => setAppointmentConfig({ ...appointmentConfig, allowCancellation: v })} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Configuracoes;
