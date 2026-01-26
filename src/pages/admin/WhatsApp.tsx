import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MessageSquare, Phone, Users, CheckCircle, Clock, Send, Search, RefreshCw, Loader2, QrCode, Wifi, WifiOff } from "lucide-react";
import { useWhatsAppKpis, useWhatsAppContacts, useWhatsAppStatus } from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";
import { whatsappApi, type WhatsAppContact } from "@/lib/api";

const WhatsApp = () => {
  const { kpis, loading: loadingKpis, refetch: refetchKpis } = useWhatsAppKpis();
  const { contacts, loading: loadingContacts, refetch: refetchContacts } = useWhatsAppContacts();
  const { status, loading: loadingStatus, refetch: refetchStatus } = useWhatsAppStatus();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedContact, setSelectedContact] = useState<WhatsAppContact | null>(null);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const { toast } = useToast();

  const loading = loadingKpis || loadingContacts || loadingStatus;

  const filteredContacts = contacts.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  const handleSendMessage = async () => {
    if (!selectedContact || !messageText.trim()) return;
    
    setSending(true);
    try {
      await whatsappApi.sendMessage(selectedContact.phone, messageText);
      toast({ title: "Mensagem enviada!", description: `Mensagem enviada para ${selectedContact.name}` });
      setMessageText("");
      setSelectedContact(null);
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível enviar.", variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  const handleRefresh = async () => {
    await Promise.all([refetchKpis(), refetchContacts(), refetchStatus()]);
    toast({ title: "Atualizado!" });
  };

  const getStatusBadge = () => {
    if (status?.connected) {
      return <Badge className="bg-green-100 text-green-700"><Wifi className="w-3 h-3 mr-1" />Conectado</Badge>;
    }
    return <Badge className="bg-red-100 text-red-700"><WifiOff className="w-3 h-3 mr-1" />Desconectado</Badge>;
  };

  const formatLastSeen = (date: string) => {
    try {
      const d = new Date(date);
      const now = new Date();
      const diff = Math.floor((now.getTime() - d.getTime()) / 1000 / 60);
      if (diff < 60) return `${diff}min atrás`;
      if (diff < 1440) return `${Math.floor(diff / 60)}h atrás`;
      return d.toLocaleDateString("pt-BR");
    } catch { return date; }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-medium text-foreground">WhatsApp</h1>
          <p className="text-muted-foreground mt-1">Gerencie sua integração com WhatsApp</p>
        </div>
        <div className="flex gap-2">
          {getStatusBadge()}
          <Button variant="outline" onClick={handleRefresh}><RefreshCw className="mr-2 h-4 w-4" />Atualizar</Button>
          {!status?.connected && (
            <Button variant="gold" onClick={() => setShowQR(true)}><QrCode className="mr-2 h-4 w-4" />Conectar</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center"><MessageSquare className="h-6 w-6 text-primary" /></div>
          <div><p className="text-2xl font-serif font-medium">{kpis?.totalMessages || 0}</p><p className="text-sm text-muted-foreground">Mensagens Hoje</p></div>
        </CardContent></Card>
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center"><Send className="h-6 w-6 text-green-500" /></div>
          <div><p className="text-2xl font-serif font-medium">{kpis?.sentMessages || 0}</p><p className="text-sm text-muted-foreground">Enviadas</p></div>
        </CardContent></Card>
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center"><Phone className="h-6 w-6 text-blue-500" /></div>
          <div><p className="text-2xl font-serif font-medium">{kpis?.receivedMessages || 0}</p><p className="text-sm text-muted-foreground">Recebidas</p></div>
        </CardContent></Card>
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center"><Users className="h-6 w-6 text-yellow-500" /></div>
          <div><p className="text-2xl font-serif font-medium">{kpis?.activeChats || 0}</p><p className="text-sm text-muted-foreground">Chats Ativos</p></div>
        </CardContent></Card>
      </div>

      <Tabs defaultValue="contacts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="contacts">Contatos</TabsTrigger>
          <TabsTrigger value="status">Status da Conexão</TabsTrigger>
        </TabsList>

        <TabsContent value="contacts">
          <Card className="shadow-card">
            <CardHeader>
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <CardTitle className="font-serif">Contatos do WhatsApp</CardTitle>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar contato..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Contato</TableHead>
                  <TableHead>Telefone</TableHead>
                  <TableHead className="hidden md:table-cell">Última Atividade</TableHead>
                  <TableHead className="text-center">Ações</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {filteredContacts.map((contact) => (
                    <TableRow key={contact.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-green-500/10 rounded-full flex items-center justify-center">
                            <MessageSquare className="h-4 w-4 text-green-500" />
                          </div>
                          <div>
                            <p className="font-medium">{contact.name}</p>
                            {contact.isClient && <Badge variant="outline" className="text-xs">Cliente</Badge>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{contact.phone}</TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground">
                        {contact.lastSeen ? formatLastSeen(contact.lastSeen) : "-"}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button variant="ghost" size="sm" onClick={() => setSelectedContact(contact)}>
                          <Send className="h-4 w-4 mr-1" />Enviar
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredContacts.length === 0 && <div className="text-center py-12 text-muted-foreground">Nenhum contato encontrado</div>}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="status">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-serif">Status da Conexão</CardTitle>
              <CardDescription>Informações sobre a conexão com o WhatsApp</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="text-lg font-medium flex items-center gap-2">
                    {status?.connected ? (
                      <><CheckCircle className="h-5 w-5 text-green-500" />Conectado</>
                    ) : (
                      <><Clock className="h-5 w-5 text-yellow-500" />Desconectado</>
                    )}
                  </p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Número</p>
                  <p className="text-lg font-medium">{status?.phoneNumber || "Não conectado"}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Instância</p>
                  <p className="text-lg font-medium">{status?.instanceName || "-"}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Última Sincronização</p>
                  <p className="text-lg font-medium">{status?.lastSync ? formatLastSeen(status.lastSync) : "-"}</p>
                </div>
              </div>
              
              {!status?.connected && (
                <div className="p-6 border-2 border-dashed rounded-lg text-center">
                  <QrCode className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="font-medium">WhatsApp não conectado</p>
                  <p className="text-sm text-muted-foreground mb-4">Clique em "Conectar" para escanear o QR Code</p>
                  <Button variant="gold" onClick={() => setShowQR(true)}>
                    <QrCode className="mr-2 h-4 w-4" />Gerar QR Code
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedContact} onOpenChange={() => setSelectedContact(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif">Enviar Mensagem</DialogTitle>
            <DialogDescription>Enviar para {selectedContact?.name} ({selectedContact?.phone})</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Mensagem</Label>
              <Textarea placeholder="Digite sua mensagem..." value={messageText} onChange={(e) => setMessageText(e.target.value)} rows={4} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedContact(null)}>Cancelar</Button>
            <Button variant="gold" onClick={handleSendMessage} disabled={sending || !messageText.trim()}>
              {sending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
              Enviar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showQR} onOpenChange={setShowQR}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Conectar WhatsApp</DialogTitle>
            <DialogDescription>Escaneie o QR Code com seu WhatsApp</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center py-8">
            <div className="w-64 h-64 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed">
              <div className="text-center">
                <QrCode className="h-16 w-16 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">QR Code será exibido aqui</p>
                <p className="text-xs text-muted-foreground mt-1">quando a API estiver conectada</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4 text-center">
              Abra o WhatsApp no seu celular, vá em Configurações → Aparelhos conectados → Conectar um aparelho
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowQR(false)}>Fechar</Button>
            <Button variant="gold" onClick={refetchStatus}><RefreshCw className="h-4 w-4 mr-2" />Verificar Conexão</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WhatsApp;
