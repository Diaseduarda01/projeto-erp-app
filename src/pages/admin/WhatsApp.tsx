import { useState, useEffect, useCallback, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MessageSquare, Phone, Users, CheckCircle, Clock, Send, RefreshCw, Loader2, QrCode, Wifi, WifiOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { WhatsAppChat, type ChatContact, type ChatMessage } from "@/components/whatsapp/chat-interface";
import { evolutionService, instanceApi } from "@/lib/evolution-api";

// Tipo simples para respostas rápidas
interface SimpleQuickReply {
  id: string;
  title: string;
  content: string;
  emoji: string;
}

const quickRepliesData: SimpleQuickReply[] = [
  { id: "1", title: "Saudação", content: "Olá! Tudo bem? Como posso ajudá-lo(a) hoje? 💆‍♀️", emoji: "👋" },
  { id: "2", title: "Confirmar", content: "Seu horário está confirmado! Te esperamos em nossa unidade. 🕐", emoji: "✅" },
  { id: "3", title: "Horários", content: "Temos horários disponíveis para hoje e amanhã. Qual horário seria melhor para você?", emoji: "📅" },
  { id: "4", title: "Preços", content: "Os valores dos nossos serviços variam. Qual serviço você tem interesse?", emoji: "💰" },
  { id: "5", title: "Local", content: "Estamos localizados na Rua Principal, 123 - Centro. Fácil acesso e estacionamento gratuito! 📍", emoji: "📍" },
  { id: "6", title: "Obrigado", content: "Obrigado por escolher o Musa SPA! Foi um prazer atendê-lo(a). Volte sempre! 💕", emoji: "💕" },
];

const WhatsApp = () => {
  const { toast } = useToast();
  
  // Estados de conexão
  const [connected, setConnected] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [profileName, setProfileName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  
  // Estados do QR Code
  const [showQR, setShowQR] = useState(false);
  const [qrCode, setQrCode] = useState<string>("");
  const [pairingCode, setPairingCode] = useState<string>("");
  const qrPollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  // Estados do chat
  const [chats, setChats] = useState<ChatContact[]>([]);
  const [selectedContactId, setSelectedContactId] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({});
  const [loadingMessages, setLoadingMessages] = useState(false);
  
  // KPIs
  const [kpis, setKpis] = useState({
    totalMessages: 0,
    sentMessages: 0,
    receivedMessages: 0,
    activeChats: 0,
  });

  // =========================================================================
  // INICIALIZAÇÃO E VERIFICAÇÃO DE CONEXÃO
  // =========================================================================

  const loadChats = useCallback(async () => {
    try {
      const chatsData = await evolutionService.getChats();
      console.log("[WhatsApp] Chats carregados:", chatsData);
      
      // Converte para o formato do componente de chat
      const formattedChats: ChatContact[] = chatsData.map((chat) => ({
        id: chat.remoteJid, // Usa remoteJid como ID principal
        name: chat.name,
        phone: chat.phone,
        photo: chat.photo,
        lastMessage: chat.lastMessage,
        lastMessageTime: chat.lastMessageTime 
          ? formatTimestamp(chat.lastMessageTime)
          : "",
        unreadCount: chat.unreadCount,
        isOnline: false,
      }));
      
      setChats(formattedChats);
      setKpis((prev) => ({ ...prev, activeChats: formattedChats.length }));
    } catch (error) {
      console.error("Erro ao carregar chats:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as conversas",
        variant: "destructive",
      });
    }
  }, [toast]);

  const checkConnection = useCallback(async () => {
    try {
      const result = await evolutionService.checkConnection();
      setConnected(result.connected);
      setPhoneNumber(result.phoneNumber || "");
      setProfileName(result.profileName || "");
      
      if (result.connected) {
        // Se conectado, carrega os chats
        await loadChats();
      }
      
      return result.connected;
    } catch (error) {
      console.error("Erro ao verificar conexão:", error);
      setConnected(false);
      return false;
    }
  }, [loadChats]);

  const loadMessages = useCallback(async (remoteJid: string) => {
    setLoadingMessages(true);
    console.log("[WhatsApp] Carregando mensagens para:", remoteJid);
    try {
      const messages = await evolutionService.getMessages(remoteJid, 100);
      console.log("[WhatsApp] Mensagens carregadas:", messages.length, messages);
      
      // Converte para o formato do componente de chat
      const formattedMessages: ChatMessage[] = messages.map((msg) => ({
        id: msg.id,
        content: msg.content,
        type: msg.type,
        timestamp: msg.timestamp,
        status: msg.status,
        isFromMe: msg.isFromMe,
      }));
      
      setChatMessages((prev) => ({
        ...prev,
        [remoteJid]: formattedMessages,
      }));
    } catch (error) {
      console.error("Erro ao carregar mensagens:", error);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  // Carrega mensagens quando seleciona um contato
  useEffect(() => {
    if (selectedContactId && connected) {
      loadMessages(selectedContactId);
    }
  }, [selectedContactId, connected, loadMessages]);

  // Inicialização
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await checkConnection();
      setLoading(false);
    };
    init();
  }, [checkConnection]);

  // =========================================================================
  // CONEXÃO E QR CODE
  // =========================================================================

  const startQrPolling = useCallback(() => {
    // Limpa polling anterior
    if (qrPollingRef.current) {
      clearInterval(qrPollingRef.current);
    }
    
    // Verifica a cada 3 segundos se conectou
    qrPollingRef.current = setInterval(async () => {
      const isConnected = await checkConnection();
      if (isConnected) {
        // Para o polling e fecha o modal
        if (qrPollingRef.current) {
          clearInterval(qrPollingRef.current);
          qrPollingRef.current = null;
        }
        setShowQR(false);
        setQrCode("");
        toast({ title: "Conectado!", description: "WhatsApp conectado com sucesso" });
      }
    }, 3000);
  }, [checkConnection, toast]);

  const generateQrCode = useCallback(async () => {
    setConnecting(true);
    try {
      const result = await evolutionService.initialize();
      
      if (result.connected) {
        setConnected(true);
        setShowQR(false);
        toast({ title: "Conectado!", description: "WhatsApp conectado com sucesso" });
        await loadChats();
      } else if (result.qrCode) {
        setQrCode(result.qrCode);
        setPairingCode(result.pairingCode || "");
        setShowQR(true);
        
        // Inicia polling para verificar se conectou
        startQrPolling();
      }
    } catch (error) {
      console.error("Erro ao gerar QR Code:", error);
      toast({
        title: "Erro",
        description: "Não foi possível gerar o QR Code. Verifique se a Evolution API está rodando.",
        variant: "destructive",
      });
    } finally {
      setConnecting(false);
    }
  }, [toast, loadChats, startQrPolling]);

  const refreshQrCode = useCallback(async () => {
    try {
      const result = await instanceApi.connect();
      if (result.base64) {
        setQrCode(result.base64);
        setPairingCode(result.pairingCode || "");
      }
    } catch (error) {
      console.error("Erro ao atualizar QR Code:", error);
    }
  }, []);

  const handleDisconnect = useCallback(async () => {
    try {
      await instanceApi.logout();
      setConnected(false);
      setPhoneNumber("");
      setProfileName("");
      setChats([]);
      setChatMessages({});
      toast({ title: "Desconectado", description: "WhatsApp desconectado" });
    } catch (error) {
      console.error("Erro ao desconectar:", error);
      toast({
        title: "Erro",
        description: "Não foi possível desconectar",
        variant: "destructive",
      });
    }
  }, [toast]);

  // Limpa polling ao desmontar
  useEffect(() => {
    return () => {
      if (qrPollingRef.current) {
        clearInterval(qrPollingRef.current);
      }
    };
  }, []);

  // =========================================================================
  // ENVIO DE MENSAGENS
  // =========================================================================

  const handleSendMessage = useCallback(async (message: string) => {
    if (!selectedContactId || !message.trim()) return;
    
    // Adiciona mensagem localmente (otimistic update)
    const tempId = `temp-${Date.now()}`;
    const newMessage: ChatMessage = {
      id: tempId,
      content: message,
      type: "text",
      timestamp: new Date().toISOString(),
      status: "pending",
      isFromMe: true,
    };
    
    setChatMessages((prev) => ({
      ...prev,
      [selectedContactId]: [...(prev[selectedContactId] || []), newMessage],
    }));
    
    try {
      const result = await evolutionService.sendMessage(selectedContactId, message);
      
      if (result.success) {
        // Atualiza status para "sent"
        setChatMessages((prev) => ({
          ...prev,
          [selectedContactId]: prev[selectedContactId].map((m) =>
            m.id === tempId 
              ? { ...m, id: result.messageId || tempId, status: "sent" as const } 
              : m
          ),
        }));
        
        setKpis((prev) => ({
          ...prev,
          totalMessages: prev.totalMessages + 1,
          sentMessages: prev.sentMessages + 1,
        }));
      } else {
        // Marca como falha
        setChatMessages((prev) => ({
          ...prev,
          [selectedContactId]: prev[selectedContactId].map((m) =>
            m.id === tempId ? { ...m, status: "failed" as const } : m
          ),
        }));
        
        toast({
          title: "Erro",
          description: "Não foi possível enviar a mensagem",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Erro ao enviar mensagem:", error);
      setChatMessages((prev) => ({
        ...prev,
        [selectedContactId]: prev[selectedContactId].map((m) =>
          m.id === tempId ? { ...m, status: "failed" as const } : m
        ),
      }));
      
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive",
      });
    }
  }, [selectedContactId, toast]);

  const handleQuickReplySelect = useCallback((reply: SimpleQuickReply) => {
    handleSendMessage(reply.content);
  }, [handleSendMessage]);

  // =========================================================================
  // REFRESH
  // =========================================================================

  const handleRefresh = useCallback(async () => {
    await checkConnection();
    if (connected) {
      await loadChats();
      if (selectedContactId) {
        await loadMessages(selectedContactId);
      }
    }
    toast({ title: "Atualizado!" });
  }, [checkConnection, connected, loadChats, selectedContactId, loadMessages, toast]);

  // =========================================================================
  // RENDER HELPERS
  // =========================================================================

  const getStatusBadge = () => {
    if (connected) {
      return (
        <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
          <Wifi className="w-3 h-3 mr-1" />
          Conectado
        </Badge>
      );
    }
    return (
      <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
        <WifiOff className="w-3 h-3 mr-1" />
        Desconectado
      </Badge>
    );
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-medium text-foreground">WhatsApp</h1>
          <p className="text-muted-foreground mt-1">
            {connected 
              ? `Conectado como ${profileName || phoneNumber}` 
              : "Conecte seu WhatsApp para começar"}
          </p>
        </div>
        <div className="flex gap-2">
          {getStatusBadge()}
          <Button variant="outline" onClick={handleRefresh} disabled={loading}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Atualizar
          </Button>
          {!connected ? (
            <Button variant="gold" onClick={generateQrCode} disabled={connecting}>
              {connecting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <QrCode className="mr-2 h-4 w-4" />
              )}
              Conectar
            </Button>
          ) : (
            <Button variant="outline" onClick={handleDisconnect}>
              <WifiOff className="mr-2 h-4 w-4" />
              Desconectar
            </Button>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="shadow-card">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <MessageSquare className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-serif font-medium">{kpis.totalMessages}</p>
              <p className="text-sm text-muted-foreground">Mensagens Hoje</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Send className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-serif font-medium">{kpis.sentMessages}</p>
              <p className="text-sm text-muted-foreground">Enviadas</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Phone className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-serif font-medium">{kpis.receivedMessages}</p>
              <p className="text-sm text-muted-foreground">Recebidas</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-serif font-medium">{kpis.activeChats}</p>
              <p className="text-sm text-muted-foreground">Conversas Ativas</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="chat" className="space-y-4">
        <TabsList>
          <TabsTrigger value="chat">💬 Conversas</TabsTrigger>
          <TabsTrigger value="status">Status da Conexão</TabsTrigger>
        </TabsList>

        <TabsContent value="chat">
          {connected ? (
            <div className="space-y-4">
              {/* Chat Interface */}
              <WhatsAppChat
                contacts={chats}
                messages={chatMessages[selectedContactId] || []}
                selectedContactId={selectedContactId}
                onSelectContact={setSelectedContactId}
                onSendMessage={handleSendMessage}
                className="h-[600px]"
              />

              {/* Quick Replies */}
              {selectedContactId && (
                <Card className="shadow-card">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">⚡ Respostas Rápidas</CardTitle>
                    <CardDescription className="text-xs">Clique para enviar rapidamente</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <div className="flex flex-wrap gap-2">
                      {quickRepliesData.map((reply) => (
                        <Button
                          key={reply.id}
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuickReplySelect(reply)}
                          className="text-xs"
                        >
                          <span className="mr-1">{reply.emoji}</span>
                          {reply.title}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <Card className="shadow-card">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
                  <QrCode className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">WhatsApp não conectado</h3>
                <p className="text-muted-foreground mb-6">
                  Conecte seu WhatsApp para ver e gerenciar suas conversas
                </p>
                <Button variant="gold" onClick={generateQrCode} disabled={connecting}>
                  {connecting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <QrCode className="mr-2 h-4 w-4" />
                  )}
                  Conectar WhatsApp
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="status">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-serif">Status da Conexão</CardTitle>
              <CardDescription>Informações sobre a conexão com o WhatsApp via Evolution API</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="text-lg font-medium flex items-center gap-2">
                    {connected ? (
                      <>
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        Conectado
                      </>
                    ) : (
                      <>
                        <Clock className="h-5 w-5 text-yellow-500" />
                        Desconectado
                      </>
                    )}
                  </p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Número</p>
                  <p className="text-lg font-medium">
                    {phoneNumber || "Não conectado"}
                  </p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Perfil</p>
                  <p className="text-lg font-medium">
                    {profileName || "-"}
                  </p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Instância</p>
                  <p className="text-lg font-medium">
                    {evolutionService.instanceName}
                  </p>
                </div>
              </div>

              {!connected && (
                <div className="p-6 border-2 border-dashed rounded-lg text-center">
                  <QrCode className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="font-medium">WhatsApp não conectado</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Clique em "Conectar" para escanear o QR Code
                  </p>
                  <Button variant="gold" onClick={generateQrCode} disabled={connecting}>
                    {connecting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <QrCode className="mr-2 h-4 w-4" />
                    )}
                    Gerar QR Code
                  </Button>
                </div>
              )}

              {connected && (
                <div className="p-4 border rounded-lg bg-green-50 dark:bg-green-900/20">
                  <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">Conexão ativa</span>
                  </div>
                  <p className="text-sm text-green-600 dark:text-green-500 mt-1">
                    Você pode enviar e receber mensagens normalmente
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* QR Code Dialog */}
      <Dialog open={showQR} onOpenChange={setShowQR}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Conectar WhatsApp</DialogTitle>
            <DialogDescription>
              Escaneie o QR Code com seu WhatsApp
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center py-6">
            {qrCode ? (
              <>
                <div className="p-4 bg-white rounded-lg border shadow-sm">
                  <img 
                    src={qrCode.startsWith('data:') ? qrCode : `data:image/png;base64,${qrCode}`} 
                    alt="QR Code WhatsApp"
                    className="w-64 h-64"
                  />
                </div>
                
                {pairingCode && (
                  <div className="mt-4 p-3 bg-muted rounded-lg text-center">
                    <p className="text-xs text-muted-foreground mb-1">Código de pareamento</p>
                    <p className="text-2xl font-mono font-bold tracking-wider">{pairingCode}</p>
                  </div>
                )}
                
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={refreshQrCode}
                  className="mt-4"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Atualizar QR Code
                </Button>
              </>
            ) : (
              <div className="w-64 h-64 bg-muted rounded-lg flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            )}
            
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Abra o WhatsApp no seu celular
              </p>
              <p className="text-sm text-muted-foreground">
                Vá em <strong>Configurações → Aparelhos conectados → Conectar</strong>
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowQR(false)}>
              Cancelar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Helper function
function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  if (diff < 60000) return "agora";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}min`;
  if (diff < 86400000) return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if (diff < 604800000) {
    const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    return days[date.getDay()];
  }
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

export default WhatsApp;
