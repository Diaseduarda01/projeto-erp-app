import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2, RefreshCw, Phone, MessageSquare, Wifi, WifiOff,
  UserCheck, Bot, Send, QrCode, Settings, GitBranch, Plus, Trash2, Save,
  Download, Upload, FileCode2, RotateCcw, Paperclip, Search, UserCircle,
  Shield, PhoneOff, MessageSquarePlus,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useChatbotWebSocket } from "@/hooks/useChatbotWebSocket";
import {
  sessionsApi, whatsappApi, companiesApi,
  EVOLUTION_EVENTS,
  type SessionSummary, type ChatMessage, type WhatsAppConnectResult,
  type FlowStep, type StepType, type InputType, type ActionType,
  type FlowTransitionRequest, type Company, type WebhookConfig,
  type InboxEventPayload, type FlowStepImportItem,
  type WhatsAppSettings, type WhatsAppProfile, type CheckNumberResult,
  type WhatsAppPrivacy, type WhatsAppChat,
} from "@/lib/chatbot-api";

// ─── helpers ──────────────────────────────────────────────────────────────────

function statusLabel(s: string) {
  const m: Record<string, string> = {
    NEW: "Nova", ACTIVE: "Ativa", COMPLETED: "Concluída", HANDOFF: "Atendimento",
  };
  return m[s] ?? s;
}

function statusVariant(s: string): "default" | "secondary" | "destructive" | "outline" {
  if (s === "HANDOFF") return "destructive";
  if (s === "ACTIVE") return "default";
  if (s === "COMPLETED") return "secondary";
  return "outline";
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

// ─── Componentes auxiliares ───────────────────────────────────────────────────

function SessionItem({
  session,
  selected,
  onClick,
}: {
  session: SessionSummary;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left px-3 py-3 rounded-lg transition-colors border",
        selected
          ? "bg-primary/10 border-primary/30"
          : "hover:bg-muted/50 border-transparent",
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium truncate flex-1">{session.phoneNumber}</span>
        <Badge variant={statusVariant(session.status)} className="text-xs ml-2 flex-shrink-0">
          {statusLabel(session.status)}
        </Badge>
      </div>
      {session.lastMessage && (
        <p className="text-xs text-muted-foreground truncate">
          {session.lastMessage.direction === "INBOUND" ? "" : "Você: "}
          {session.lastMessage.text}
        </p>
      )}
      <p className="text-xs text-muted-foreground mt-1">
        {session.lastActivity ? fmtDate(session.lastActivity) + " " + fmtTime(session.lastActivity) : "—"}
      </p>
    </button>
  );
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isOut = msg.direction === "OUTBOUND";
  return (
    <div className={cn("flex mb-2", isOut ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-3 py-2 text-sm",
          isOut
            ? "bg-primary text-primary-foreground rounded-br-sm"
            : "bg-muted text-foreground rounded-bl-sm",
        )}
      >
        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
        <p className={cn("text-xs mt-1 text-right", isOut ? "text-primary-foreground/70" : "text-muted-foreground")}>
          {fmtTime(msg.createdAt)}
        </p>
      </div>
    </div>
  );
}

// ─── sort helper ──────────────────────────────────────────────────────────────

const byLastActivity = (a: SessionSummary, b: SessionSummary) =>
  new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime();

// ─── Aba Atendimento ──────────────────────────────────────────────────────────

function PainelAtendimento({ companyId }: { companyId: string }) {
  const { toast } = useToast();
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [selected, setSelected] = useState<SessionSummary | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const selectedIdRef = useRef<string | null>(null);

  // ── busca / nova conversa ──────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewConvModal, setShowNewConvModal] = useState(false);
  const [newConvNumber, setNewConvNumber] = useState("");
  const [newConvTexto, setNewConvTexto] = useState("");
  const [newConvSending, setNewConvSending] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [chatResults, setChatResults] = useState<WhatsAppChat[]>([]);
  const [searchingChats, setSearchingChats] = useState(false);

  // ── phone check (badge ✓/✗ no HANDOFF) ───────────────────────────────────
  const [phoneCheckResult, setPhoneCheckResult] = useState<CheckNumberResult | null>(null);
  const [checkingPhone, setCheckingPhone] = useState(false);

  useEffect(() => { selectedIdRef.current = selected?.id ?? null; }, [selected?.id]);

  // ── WebSocket ──────────────────────────────────────────────────────────────

  const handleInboxEvent = useCallback((event: InboxEventPayload) => {
    setSessions((prev) => {
      const idx = prev.findIndex((s) => s.id === event.sessionId);
      if (idx < 0) {
        // New session arrived — add to top
        const newSession: SessionSummary = {
          id: event.sessionId,
          phoneNumber: event.phoneNumber,
          status: event.status,
          currentStepKey: event.currentStepKey,
          lastActivity: event.lastActivity,
          lastMessage: null,
        };
        return [newSession, ...prev].sort(byLastActivity);
      }
      const next = [...prev];
      next[idx] = {
        ...next[idx],
        status: event.status,
        currentStepKey: event.currentStepKey,
        lastActivity: event.lastActivity,
      };
      return next.sort(byLastActivity);
    });
    // Keep selected session status in sync
    setSelected((s) =>
      s?.id === event.sessionId
        ? { ...s, status: event.status, currentStepKey: event.currentStepKey, lastActivity: event.lastActivity }
        : s,
    );
  }, []);

  const handleWsMessage = useCallback((msg: ChatMessage) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev; // dedup
      return [...prev, msg];
    });
    setSessions((prev) =>
      prev.map((s) =>
        s.id === selectedIdRef.current
          ? { ...s, lastMessage: msg, lastActivity: msg.createdAt }
          : s,
      ),
    );
  }, []);

  const { connected } = useChatbotWebSocket({
    selectedSessionId: selected?.id ?? null,
    onInboxEvent: handleInboxEvent,
    onMessage: handleWsMessage,
  });

  // ── REST (initial loads only, no polling) ──────────────────────────────────

  const fetchSessions = useCallback(async () => {
    if (!companyId) return;
    setLoadingSessions(true);
    try {
      const data = await sessionsApi.list(companyId);
      setSessions(data.sort(byLastActivity));
    } catch {
      toast({ title: "Erro ao carregar sessões", variant: "destructive" });
    } finally {
      setLoadingSessions(false);
    }
  }, [companyId, toast]);

  const fetchMessages = useCallback(async (sessionId: string) => {
    setLoadingMsgs(true);
    try {
      const page = await sessionsApi.messages(sessionId);
      setMessages(page.content);
    } catch {
      toast({ title: "Erro ao carregar mensagens", variant: "destructive" });
    } finally {
      setLoadingMsgs(false);
    }
  }, [toast]);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  useEffect(() => {
    if (selected) {
      fetchMessages(selected.id);
    }
  }, [selected?.id, fetchMessages]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // phone check ao selecionar sessão em HANDOFF
  useEffect(() => {
    if (!selected || selected.status !== "HANDOFF" || !companyId) {
      setPhoneCheckResult(null);
      return;
    }
    setCheckingPhone(true);
    whatsappApi.checkNumber(companyId, selected.phoneNumber)
      .then(setPhoneCheckResult)
      .catch(() => setPhoneCheckResult(null))
      .finally(() => setCheckingPhone(false));
  }, [selected?.id, selected?.status, companyId]); // eslint-disable-line react-hooks/exhaustive-deps

  // busca contatos WPP no modal "nova conversa"
  useEffect(() => {
    if (!chatSearchQuery.trim() || !companyId) { setChatResults([]); return; }
    const t = setTimeout(async () => {
      setSearchingChats(true);
      try {
        const res = await whatsappApi.chats(companyId, chatSearchQuery.trim());
        setChatResults(res);
      } catch { setChatResults([]); }
      finally { setSearchingChats(false); }
    }, 400);
    return () => clearTimeout(t);
  }, [chatSearchQuery, companyId]);

  // ── Actions ────────────────────────────────────────────────────────────────

  const handleSelectSession = (s: SessionSummary) => {
    setSelected(s);
    setMessages([]);
    setTexto("");
    setPhoneCheckResult(null);
  };

  const handleEnviarMidia = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selected) return;
    e.target.value = "";
    setEnviando(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      await sessionsApi.enviarMidia(selected.id, fd);
      toast({ title: "Arquivo enviado" });
    } catch (err: any) {
      toast({ title: "Erro ao enviar arquivo", description: err.message, variant: "destructive" });
    } finally {
      setEnviando(false);
    }
  };

  const handleEnviarNovaConv = async () => {
    if (!newConvNumber.trim() || !newConvTexto.trim()) return;
    setNewConvSending(true);
    try {
      await whatsappApi.enviarMensagemProativa(companyId, newConvNumber.trim(), newConvTexto.trim());
      toast({ title: "Mensagem enviada!" });
      setShowNewConvModal(false);
      setNewConvNumber("");
      setNewConvTexto("");
      setChatSearchQuery("");
      setChatResults([]);
    } catch (e: any) {
      toast({ title: "Erro ao enviar", description: e.message, variant: "destructive" });
    } finally {
      setNewConvSending(false);
    }
  };

  const handleEnviar = async () => {
    if (!selected || !texto.trim()) return;
    setEnviando(true);
    try {
      await sessionsApi.enviarMensagem(selected.id, texto.trim());
      setTexto("");
      // WebSocket will push the sent message back — no re-fetch needed
    } catch (e: any) {
      toast({ title: "Erro ao enviar", description: e.message, variant: "destructive" });
    } finally {
      setEnviando(false);
    }
  };

  const handleHandoff = async () => {
    if (!selected) return;
    setActionLoading(true);
    try {
      await sessionsApi.handoff(selected.id);
      toast({ title: "Conversa assumida" });
      // Status update arrives via /topic/inbox
    } catch (e: any) {
      toast({ title: "Erro", description: e.message, variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReativar = async () => {
    if (!selected) return;
    setActionLoading(true);
    try {
      await sessionsApi.reativar(selected.id);
      toast({ title: "Devolvido ao bot" });
      // Status update arrives via /topic/inbox
    } catch (e: any) {
      toast({ title: "Erro", description: e.message, variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  const isHandoff = selected?.status === "HANDOFF";

  return (
    <div className="flex gap-4 h-[calc(100vh-220px)] min-h-[500px]">
      {/* Sessions list */}
      <Card className="w-72 flex-shrink-0 flex flex-col">
        <CardHeader className="pb-2 pt-4 px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-semibold">Conversas</CardTitle>
              <span
                className={cn(
                  "inline-block w-2 h-2 rounded-full flex-shrink-0",
                  connected ? "bg-green-500" : "bg-muted-foreground/40",
                )}
                title={connected ? "Tempo real ativo" : "Reconectando..."}
              />
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setShowNewConvModal(true)}
                title="Nova conversa"
              >
                <MessageSquarePlus className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={fetchSessions}
                disabled={loadingSessions}
              >
                <RefreshCw className={cn("h-4 w-4", loadingSessions && "animate-spin")} />
              </Button>
            </div>
          </div>
          <div className="relative mt-2">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrar sessões..."
              className="h-8 pl-8 text-xs"
            />
          </div>
        </CardHeader>
        <Separator />
        <ScrollArea className="flex-1 px-2 py-2">
          {(() => {
            const filtered = searchQuery.trim()
              ? sessions.filter((s) =>
                  s.phoneNumber.includes(searchQuery.trim()) ||
                  (s.lastMessage?.text ?? "").toLowerCase().includes(searchQuery.toLowerCase()),
                )
              : sessions;
            if (loadingSessions && sessions.length === 0)
              return (
                <div className="flex justify-center py-6">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              );
            if (filtered.length === 0)
              return <p className="text-xs text-muted-foreground text-center py-6">Nenhuma conversa</p>;
            return (
              <div className="space-y-1">
                {filtered.map((s) => (
                  <SessionItem
                    key={s.id}
                    session={s}
                    selected={selected?.id === s.id}
                    onClick={() => handleSelectSession(s)}
                  />
                ))}
              </div>
            );
          })()}
        </ScrollArea>
      </Card>

      {/* Modal nova conversa */}
      <Dialog open={showNewConvModal} onOpenChange={(o) => { setShowNewConvModal(o); if (!o) { setChatSearchQuery(""); setChatResults([]); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Nova conversa</DialogTitle>
            <DialogDescription>Inicie uma conversa proativa via WhatsApp.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label className="text-xs">Buscar contato</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  value={chatSearchQuery}
                  onChange={(e) => setChatSearchQuery(e.target.value)}
                  placeholder="Nome ou número..."
                  className="pl-8 text-sm"
                />
              </div>
              {searchingChats && (
                <div className="flex items-center gap-2 py-1">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Buscando...</span>
                </div>
              )}
              {chatResults.length > 0 && (
                <div className="border rounded-md overflow-hidden max-h-36 overflow-y-auto">
                  {chatResults.map((c) => (
                    <button
                      key={c.id}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-muted/50 flex items-center gap-2 border-b last:border-0"
                      onClick={() => { setNewConvNumber(c.phoneNumber); setChatSearchQuery(""); setChatResults([]); }}
                    >
                      <Phone className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                      <span className="flex-1 truncate">{c.pushName ?? c.phoneNumber}</span>
                      <span className="text-xs text-muted-foreground font-mono">{c.phoneNumber}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Número (com DDI e DDD)</Label>
              <Input
                value={newConvNumber}
                onChange={(e) => setNewConvNumber(e.target.value)}
                placeholder="5511999999999"
                className="font-mono text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Mensagem</Label>
              <Textarea
                value={newConvTexto}
                onChange={(e) => setNewConvTexto(e.target.value)}
                placeholder="Digite sua mensagem..."
                rows={3}
                className="text-sm resize-none"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewConvModal(false)}>Cancelar</Button>
            <Button
              onClick={handleEnviarNovaConv}
              disabled={newConvSending || !newConvNumber.trim() || !newConvTexto.trim()}
            >
              {newConvSending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
              Enviar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Chat panel */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {!selected ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Selecione uma conversa</p>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/30 flex-shrink-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm font-medium">{selected.phoneNumber}</span>
                <Badge variant={statusVariant(selected.status)} className="text-xs">
                  {statusLabel(selected.status)}
                </Badge>
                {checkingPhone && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
                {!checkingPhone && phoneCheckResult && (
                  <Badge
                    variant={phoneCheckResult.exists ? "default" : "destructive"}
                    className={cn("text-xs", phoneCheckResult.exists && "bg-green-500 hover:bg-green-500")}
                  >
                    {phoneCheckResult.exists ? "✓ No WhatsApp" : "✗ Inválido"}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                {!isHandoff ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs h-7"
                    onClick={handleHandoff}
                    disabled={actionLoading}
                  >
                    {actionLoading
                      ? <Loader2 className="h-3 w-3 animate-spin mr-1" />
                      : <UserCheck className="h-3 w-3 mr-1" />}
                    Assumir
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs h-7"
                    onClick={handleReativar}
                    disabled={actionLoading}
                  >
                    {actionLoading
                      ? <Loader2 className="h-3 w-3 animate-spin mr-1" />
                      : <Bot className="h-3 w-3 mr-1" />}
                    Devolver ao bot
                  </Button>
                )}
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 px-4 py-3">
              {loadingMsgs && messages.length === 0 && (
                <div className="flex justify-center py-6">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              )}
              {messages.map((m) => <MessageBubble key={m.id} msg={m} />)}
              <div ref={messagesEndRef} />
            </ScrollArea>

            {/* Send box */}
            {isHandoff && (
              <div className="flex items-end gap-2 px-4 py-3 border-t flex-shrink-0">
                <input
                  ref={mediaInputRef}
                  type="file"
                  accept="image/*,application/pdf,audio/*"
                  className="hidden"
                  onChange={handleEnviarMidia}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 flex-shrink-0 text-muted-foreground"
                  onClick={() => mediaInputRef.current?.click()}
                  disabled={enviando}
                  title="Enviar arquivo (imagem, PDF ou áudio)"
                >
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Textarea
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  placeholder="Digite uma mensagem..."
                  className="resize-none text-sm min-h-[40px] max-h-[120px]"
                  rows={1}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleEnviar();
                    }
                  }}
                />
                <Button
                  size="icon"
                  onClick={handleEnviar}
                  disabled={enviando || !texto.trim()}
                  className="h-10 w-10 flex-shrink-0"
                >
                  {enviando
                    ? <Loader2 className="h-4 w-4 animate-spin" />
                    : <Send className="h-4 w-4" />}
                </Button>
              </div>
            )}
            {!isHandoff && (
              <div className="px-4 py-3 border-t flex-shrink-0">
                <p className="text-xs text-muted-foreground text-center">
                  Clique em <strong>Assumir</strong> para responder manualmente
                </p>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}

// ─── Card Comportamento (usado em PainelWhatsApp) ─────────────────────────────

function CardComportamento({ companyId }: { companyId: string }) {
  const { toast } = useToast();
  const [settings, setSettings] = useState<WhatsAppSettings>({ rejectCall: false, msgCall: "", groupsIgnore: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    whatsappApi.getSettings(companyId)
      .then(setSettings)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [companyId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await whatsappApi.setSettings(companyId, settings);
      setSettings(saved);
      toast({ title: "Comportamento salvo" });
    } catch (e: any) {
      toast({ title: "Erro ao salvar", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <PhoneOff className="h-4 w-4" />
          Comportamento
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Rejeitar chamadas</p>
            <p className="text-xs text-muted-foreground">Recusa chamadas de voz/vídeo automaticamente</p>
          </div>
          <Switch
            checked={settings.rejectCall}
            onCheckedChange={(v) => setSettings((s) => ({ ...s, rejectCall: v }))}
          />
        </div>
        {settings.rejectCall && (
          <div className="space-y-1">
            <Label className="text-xs">Mensagem ao rejeitar chamada</Label>
            <Input
              value={settings.msgCall}
              onChange={(e) => setSettings((s) => ({ ...s, msgCall: e.target.value }))}
              placeholder="Não atendemos por chamadas. Use o chat."
              className="text-sm"
            />
          </div>
        )}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Ignorar grupos</p>
            <p className="text-xs text-muted-foreground">Não responde a mensagens de grupos</p>
          </div>
          <Switch
            checked={settings.groupsIgnore}
            onCheckedChange={(v) => setSettings((s) => ({ ...s, groupsIgnore: v }))}
          />
        </div>
        <Button onClick={handleSave} disabled={saving} size="sm" className="w-full">
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
          Salvar comportamento
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Aba WhatsApp ──────────────────────────────────────────────────────────────

const QR_TTL = 25;

function PainelWhatsApp({ companyId }: { companyId: string }) {
  const { toast } = useToast();
  const [state, setState] = useState<string>("—");
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(QR_TTL);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStatus = useCallback(async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const res = await whatsappApi.status(companyId);
      setState(res.state);
      if (res.state === "open") setQrCode(null);
    } catch {
      setState("erro");
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => { fetchStatus(); }, [fetchStatus]);

  const applyQr = (res: WhatsAppConnectResult) => {
    if (res.connected) {
      setState("open");
      setQrCode(null);
      toast({ title: "WhatsApp conectado" });
    } else if (res.qrCode) {
      setQrCode(res.qrCode);
      setState("connecting");
      setCountdown(QR_TTL);
    }
  };

  const handleConnect = async () => {
    setConnecting(true);
    setQrCode(null);
    try {
      applyQr(await whatsappApi.connect(companyId));
    } catch (e: any) {
      toast({ title: "Erro ao conectar", description: e.message, variant: "destructive" });
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    setConnecting(true);
    try {
      await whatsappApi.disconnect(companyId);
      setState("close");
      setQrCode(null);
      toast({ title: "WhatsApp desconectado" });
    } catch (e: any) {
      toast({ title: "Erro ao desconectar", description: e.message, variant: "destructive" });
    } finally {
      setConnecting(false);
    }
  };

  const handleRestart = async () => {
    setConnecting(true);
    try {
      await whatsappApi.restart(companyId);
      toast({ title: "Reiniciando conexão...", description: "Verifique o status em alguns segundos." });
      setTimeout(fetchStatus, 3000);
    } catch (e: any) {
      toast({ title: "Erro ao reiniciar", description: e.message, variant: "destructive" });
    } finally {
      setConnecting(false);
    }
  };

  const doRefreshQr = useCallback(async () => {
    if (!qrCode && state !== "connecting") return;
    setRefreshing(true);
    try {
      applyQr(await whatsappApi.qrcode(companyId));
    } catch {
      // silencioso — tenta de novo no próximo ciclo
    } finally {
      setRefreshing(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId, qrCode, state]);

  // countdown + auto-refresh enquanto aguardando QR
  useEffect(() => {
    if (!qrCode && state !== "connecting") return;
    const tick = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          doRefreshQr();
          return QR_TTL;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [qrCode, state, doRefreshQr]);

  // poll status a cada 5s enquanto aguardando para detectar conexão
  useEffect(() => {
    if (state !== "connecting") return;
    const poll = setInterval(fetchStatus, 5000);
    return () => clearInterval(poll);
  }, [state, fetchStatus]);

  const isOpen = state === "open";
  const isConnecting = state === "connecting";

  return (
    <div className="max-w-lg space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            {isOpen
              ? <Wifi className="h-4 w-4 text-green-500" />
              : <WifiOff className="h-4 w-4 text-muted-foreground" />}
            Status da Conexão
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <span className="text-sm text-muted-foreground">Estado</span>
            <Badge
              variant={isOpen ? "default" : isConnecting ? "outline" : "secondary"}
              className={cn(isOpen && "bg-green-500 hover:bg-green-500")}
            >
              {loading ? "..." : state}
            </Badge>
          </div>

          <div className="flex gap-2">
            {!isOpen ? (
              <>
                <Button onClick={handleConnect} disabled={connecting || !companyId} className="flex-1">
                  {connecting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Conectar WhatsApp
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleRestart}
                  disabled={connecting || !companyId}
                  title="Reiniciar conexão"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button
                variant="destructive"
                onClick={handleDisconnect}
                disabled={connecting}
                className="flex-1"
              >
                {connecting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Desconectar
              </Button>
            )}
            <Button variant="outline" size="icon" onClick={fetchStatus} disabled={loading}>
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            </Button>
          </div>
        </CardContent>
      </Card>

      {(qrCode || isConnecting) && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <QrCode className="h-4 w-4" />
                QR Code
              </CardTitle>
              <div className="flex items-center gap-2">
                {qrCode && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {refreshing ? "atualizando..." : `${countdown}s`}
                  </span>
                )}
                <Button variant="ghost" size="sm" className="text-xs h-7" onClick={doRefreshQr} disabled={refreshing}>
                  {refreshing ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
                  Atualizar
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex justify-center">
            {qrCode ? (
              <img
                src={qrCode.startsWith("data:") ? qrCode : `data:image/png;base64,${qrCode}`}
                alt="QR Code WhatsApp"
                className="w-64 h-64 rounded-lg"
              />
            ) : (
              <div className="w-64 h-64 flex items-center justify-center bg-muted rounded-lg">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            )}
          </CardContent>
          <p className="text-xs text-muted-foreground text-center pb-4 px-4">
            Escaneie com o WhatsApp: Configurações → Dispositivos conectados → Adicionar
          </p>
        </Card>
      )}

      <CardComportamento companyId={companyId} />
    </div>
  );
}

// ─── Painel Webhook ───────────────────────────────────────────────────────────

function PainelWebhook({ companyId }: { companyId: string }) {
  const { toast } = useToast();
  const [config, setConfig] = useState<WebhookConfig | null>(null);
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    whatsappApi.getWebhook(companyId).then((cfg) => {
      setConfig(cfg);
      setUrl(cfg.url ?? "");
      setEvents(cfg.events ?? []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [companyId]);

  const toggleEvent = (key: string) =>
    setEvents((prev) => prev.includes(key) ? prev.filter((e) => e !== key) : [...prev, key]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await whatsappApi.setWebhook(companyId, { url, events });
      setConfig(saved);
      toast({ title: "Webhook configurado com sucesso" });
    } catch (e: any) {
      toast({ title: "Erro ao salvar webhook", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-12">
      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
    </div>
  );

  return (
    <div className="max-w-lg space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Configuração de Webhook
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <span className="text-sm text-muted-foreground">Status atual</span>
            <Badge variant={config?.enabled ? "default" : "secondary"}
              className={cn(config?.enabled && "bg-green-500 hover:bg-green-500")}>
              {config?.enabled ? "Ativo" : "Inativo"}
            </Badge>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">URL do Webhook</Label>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="http://dias-chatbot:8085/webhook/musa-spa-estetica"
              className="font-mono text-xs"
            />
            <p className="text-xs text-muted-foreground">
              URL que a Evolution API chamará ao receber eventos. Deve ser acessível pelo container da Evolution API.
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Eventos</Label>
            <div className="space-y-1.5">
              {EVOLUTION_EVENTS.map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-muted/50">
                  <input
                    type="checkbox"
                    className="rounded"
                    checked={events.includes(key)}
                    onChange={() => toggleEvent(key)}
                  />
                  <span className="text-sm">{label}</span>
                  <span className="text-xs text-muted-foreground font-mono ml-auto">{key}</span>
                </label>
              ))}
            </div>
          </div>

          <Button onClick={handleSave} disabled={saving} className="w-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            Salvar e Ativar Webhook
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Aba Flow Builder ──────────────────────────────────────────────────────────

const STEP_TYPE_LABELS: Record<StepType, string> = {
  MENU: "Menu", INPUT: "Input", ACTION: "Ação", END: "Fim",
};

const STEP_TYPE_BADGE: Record<StepType, string> = {
  MENU: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300",
  INPUT: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-300",
  ACTION: "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300",
  END: "bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400",
};

const ACTION_TYPE_LABELS: Record<ActionType, string> = {
  CARREGAR_DADOS_EMPRESA: "Carregar dados da empresa",
  LISTAR_SERVICOS: "Listar serviços",
  BUSCAR_OU_CRIAR_CLIENTE: "Buscar / criar cliente",
  VERIFICAR_DISPONIBILIDADE: "Verificar disponibilidade",
  CRIAR_AGENDAMENTO: "Criar agendamento",
  LISTAR_AGENDAMENTOS: "Listar agendamentos do cliente",
  CANCELAR_AGENDAMENTO: "Cancelar agendamento",
};

const INPUT_TYPE_LABELS: Record<InputType, string> = {
  TEXT: "Texto livre",
  PHONE: "Telefone",
  DATE: "Data",
  NUMBER: "Número",
  EMAIL: "E-mail",
};

type TransitionDraft = { trigger: string; nextStepKey: string; sortOrder: number };

interface StepForm {
  type: StepType;
  messageTemplate: string;
  inputType: InputType | "";
  sessionDataKey: string;
  defaultNextStepKey: string;
  actionType: ActionType | "";
  transitions: TransitionDraft[];
}

function stepToForm(step: FlowStep): StepForm {
  return {
    type: step.type,
    messageTemplate: step.messageTemplate ?? "",
    inputType: step.inputType ?? "",
    sessionDataKey: step.sessionDataKey ?? "",
    defaultNextStepKey: step.defaultNextStepKey ?? "",
    actionType: step.actionType ?? "",
    transitions: step.transitions.map((t) => ({
      trigger: t.trigger,
      nextStepKey: t.nextStepKey,
      sortOrder: t.sortOrder,
    })),
  };
}

const EMPTY_FORM: StepForm = {
  type: "MENU",
  messageTemplate: "",
  inputType: "",
  sessionDataKey: "",
  defaultNextStepKey: "",
  actionType: "",
  transitions: [],
};

function TransitionsEditor({
  transitions,
  onChange,
}: {
  transitions: TransitionDraft[];
  onChange: (t: TransitionDraft[]) => void;
}) {
  const update = (idx: number, field: keyof TransitionDraft, val: string | number) => {
    const next = transitions.map((t, i) => i === idx ? { ...t, [field]: val } : t);
    onChange(next);
  };

  const add = () =>
    onChange([...transitions, { trigger: "", nextStepKey: "", sortOrder: transitions.length }]);

  const remove = (idx: number) =>
    onChange(transitions.filter((_, i) => i !== idx));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground">Transições</Label>
        <Button type="button" variant="ghost" size="sm" className="h-6 text-xs" onClick={add}>
          <Plus className="h-3 w-3 mr-1" /> Adicionar
        </Button>
      </div>
      {transitions.length === 0 && (
        <p className="text-xs text-muted-foreground italic">Nenhuma transição</p>
      )}
      {transitions.map((t, i) => (
        <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
          <Input
            className="h-7 text-xs"
            placeholder="Gatilho (ex: 1)"
            value={t.trigger}
            onChange={(e) => update(i, "trigger", e.target.value)}
          />
          <Input
            className="h-7 text-xs"
            placeholder="Próximo step"
            value={t.nextStepKey}
            onChange={(e) => update(i, "nextStepKey", e.target.value)}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive hover:text-destructive"
            onClick={() => remove(i)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
    </div>
  );
}

function StepEditor({
  companyId,
  step,
  allSteps,
  onSaved,
  onDeleted,
}: {
  companyId: string;
  step: FlowStep | null;
  allSteps: FlowStep[];
  onSaved: (s: FlowStep) => void;
  onDeleted: (id: string) => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState<StepForm>(step ? stepToForm(step) : EMPTY_FORM);
  const [newStepKey, setNewStepKey] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isCreate = step === null;

  useEffect(() => {
    setForm(step ? stepToForm(step) : EMPTY_FORM);
    setNewStepKey("");
  }, [step?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof StepForm>(k: K, v: StepForm[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.messageTemplate.trim()) {
      toast({ title: "Mensagem obrigatória", variant: "destructive" });
      return;
    }
    if (isCreate && !newStepKey.trim()) {
      toast({ title: "Step key obrigatória", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const transitions: FlowTransitionRequest[] = form.transitions
        .filter((t) => t.trigger && t.nextStepKey)
        .map((t, i) => ({ ...t, sortOrder: i }));

      let saved: FlowStep;
      if (isCreate) {
        saved = await companiesApi.createStep(companyId, {
          stepKey: newStepKey.trim().toUpperCase().replace(/\s+/g, "_"),
          type: form.type,
          messageTemplate: form.messageTemplate,
          inputType: form.inputType || null,
          sessionDataKey: form.sessionDataKey || null,
          defaultNextStepKey: form.defaultNextStepKey || null,
          actionType: form.actionType || null,
          transitions,
        });
      } else {
        saved = await companiesApi.updateStep(companyId, step.id, {
          type: form.type,
          messageTemplate: form.messageTemplate,
          inputType: form.inputType || null,
          sessionDataKey: form.sessionDataKey || null,
          defaultNextStepKey: form.defaultNextStepKey || null,
          actionType: form.actionType || null,
          transitions,
        });
      }
      toast({ title: isCreate ? "Step criado" : "Step salvo" });
      onSaved(saved);
    } catch (e: any) {
      toast({ title: "Erro ao salvar", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!step) return;
    if (!confirm(`Excluir o step "${step.stepKey}"?`)) return;
    setDeleting(true);
    try {
      await companiesApi.deleteStep(companyId, step.id);
      toast({ title: "Step excluído" });
      onDeleted(step.id);
    } catch (e: any) {
      toast({ title: "Erro ao excluir", description: e.message, variant: "destructive" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">
          {isCreate ? "Novo Step" : `Editando: ${step.stepKey}`}
        </h3>
        {!isCreate && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-destructive hover:text-destructive"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Trash2 className="h-3 w-3 mr-1" />}
            Excluir
          </Button>
        )}
      </div>

      {isCreate && (
        <div className="space-y-1">
          <Label className="text-xs">Step Key <span className="text-destructive">*</span></Label>
          <Input
            className="h-8 text-sm font-mono"
            placeholder="ex: MAIN_MENU"
            value={newStepKey}
            onChange={(e) => setNewStepKey(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">Será convertido para maiúsculas</p>
        </div>
      )}

      <div className="space-y-1">
        <Label className="text-xs">Tipo</Label>
        <Select value={form.type} onValueChange={(v) => set("type", v as StepType)}>
          <SelectTrigger className="h-8 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(STEP_TYPE_LABELS) as StepType[]).map((t) => (
              <SelectItem key={t} value={t}>{STEP_TYPE_LABELS[t]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Mensagem <span className="text-destructive">*</span></Label>
        <Textarea
          className="text-sm resize-none"
          rows={4}
          placeholder="Texto que o bot vai enviar"
          value={form.messageTemplate}
          onChange={(e) => set("messageTemplate", e.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          Variáveis: {"{{nome}}"}, {"{{servicos}}"}, {"{{slots}}"}
        </p>
      </div>

      {form.type === "MENU" && (
        <TransitionsEditor
          transitions={form.transitions}
          onChange={(t) => set("transitions", t)}
        />
      )}

      {form.type === "INPUT" && (
        <>
          <div className="space-y-1">
            <Label className="text-xs">Tipo de Input</Label>
            <Select
              value={form.inputType}
              onValueChange={(v) => set("inputType", v as InputType)}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(INPUT_TYPE_LABELS) as InputType[]).map((t) => (
                  <SelectItem key={t} value={t}>{INPUT_TYPE_LABELS[t]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Chave de Sessão (sessionDataKey)</Label>
            <Input
              className="h-8 text-sm font-mono"
              placeholder="ex: cliente_nome"
              value={form.sessionDataKey}
              onChange={(e) => set("sessionDataKey", e.target.value)}
            />
          </div>
        </>
      )}

      {form.type === "ACTION" && (
        <div className="space-y-1">
          <Label className="text-xs">Ação</Label>
          <Select
            value={form.actionType}
            onValueChange={(v) => set("actionType", v as ActionType)}
          >
            <SelectTrigger className="h-8 text-sm">
              <SelectValue placeholder="Selecione..." />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(ACTION_TYPE_LABELS) as ActionType[]).map((t) => (
                <SelectItem key={t} value={t}>{ACTION_TYPE_LABELS[t]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {form.type !== "END" && (
        <div className="space-y-1">
          <Label className="text-xs">Próximo step padrão</Label>
          <Select
            value={form.defaultNextStepKey || "__none__"}
            onValueChange={(v) => set("defaultNextStepKey", v === "__none__" ? "" : v)}
          >
            <SelectTrigger className="h-8 text-sm">
              <SelectValue placeholder="Nenhum" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">— Nenhum —</SelectItem>
              {allSteps
                .filter((s) => !step || s.id !== step.id)
                .map((s) => (
                  <SelectItem key={s.id} value={s.stepKey}>
                    {s.stepKey}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <Button onClick={handleSave} disabled={saving} className="w-full h-9">
        {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
        {isCreate ? "Criar Step" : "Salvar Alterações"}
      </Button>
    </div>
  );
}

// ─── Templates de fluxo prontos ───────────────────────────────────────────────

const TEMPLATE_AGENDAMENTO_COMPLETO: FlowStepImportItem[] = [
  {
    stepKey: "MAIN_MENU", type: "MENU",
    messageTemplate: "Olá! Bem-vindo(a)! 👋\nComo posso te ajudar?\n\n1️⃣ Agendar serviço\n2️⃣ Meus agendamentos\n3️⃣ Informações da empresa\n0️⃣ Encerrar",
    transitions: [
      { trigger: "1", nextStepKey: "COLETAR_NOME", sortOrder: 0 },
      { trigger: "2", nextStepKey: "LISTAR_AGENDAMENTOS", sortOrder: 1 },
      { trigger: "3", nextStepKey: "INFO_EMPRESA", sortOrder: 2 },
      { trigger: "0", nextStepKey: "FIM", sortOrder: 3 },
    ],
  },
  { stepKey: "COLETAR_NOME", type: "INPUT", messageTemplate: "Para agendar, preciso de algumas informações.\n\n📝 Qual é o seu nome completo?", inputType: "TEXT", sessionDataKey: "cliente_nome", defaultNextStepKey: "BUSCAR_CLIENTE" },
  { stepKey: "BUSCAR_CLIENTE", type: "ACTION", messageTemplate: "Buscando seu cadastro...", actionType: "BUSCAR_OU_CRIAR_CLIENTE", defaultNextStepKey: "LISTAR_SERVICOS" },
  { stepKey: "LISTAR_SERVICOS", type: "ACTION", messageTemplate: "Carregando serviços disponíveis...", actionType: "LISTAR_SERVICOS", defaultNextStepKey: "ESCOLHER_SERVICO" },
  { stepKey: "ESCOLHER_SERVICO", type: "INPUT", messageTemplate: "{{servicos}}\n\nDigite o número do serviço desejado:", inputType: "NUMBER", sessionDataKey: "servico_opcao", defaultNextStepKey: "COLETAR_DATA" },
  { stepKey: "COLETAR_DATA", type: "INPUT", messageTemplate: "📅 Para qual data deseja agendar?\nDigite no formato DD/MM/AAAA (ex: 25/12/2025):", inputType: "DATE", sessionDataKey: "data_agendamento", defaultNextStepKey: "VERIFICAR_DISPONIBILIDADE" },
  { stepKey: "VERIFICAR_DISPONIBILIDADE", type: "ACTION", messageTemplate: "Verificando horários disponíveis...", actionType: "VERIFICAR_DISPONIBILIDADE", defaultNextStepKey: "ESCOLHER_HORARIO" },
  { stepKey: "ESCOLHER_HORARIO", type: "INPUT", messageTemplate: "{{slots}}\n\nDigite o número do horário desejado:", inputType: "NUMBER", sessionDataKey: "slot_opcao", defaultNextStepKey: "CRIAR_AGENDAMENTO" },
  { stepKey: "CRIAR_AGENDAMENTO", type: "ACTION", messageTemplate: "Confirmando seu agendamento...", actionType: "CRIAR_AGENDAMENTO", defaultNextStepKey: "AGENDAMENTO_CONFIRMADO" },
  { stepKey: "AGENDAMENTO_CONFIRMADO", type: "END", messageTemplate: "✅ Agendamento confirmado!\n\nTe aguardamos no dia e horário combinados. Em caso de dúvidas, fale conosco. 😊" },
  { stepKey: "LISTAR_AGENDAMENTOS", type: "ACTION", messageTemplate: "Buscando seus agendamentos...", actionType: "LISTAR_AGENDAMENTOS", defaultNextStepKey: "MENU_CANCELAR" },
  {
    stepKey: "MENU_CANCELAR", type: "MENU",
    messageTemplate: "{{agendamentos_menu}}\n\nDigite o número para cancelar\n0️⃣ Voltar ao menu principal",
    sessionDataKey: "agendamento_opcao",
    defaultNextStepKey: "CANCELAR_AGENDAMENTO",
    transitions: [{ trigger: "0", nextStepKey: "MAIN_MENU", sortOrder: 0 }],
  },
  { stepKey: "CANCELAR_AGENDAMENTO", type: "ACTION", messageTemplate: "Cancelando agendamento...", actionType: "CANCELAR_AGENDAMENTO", defaultNextStepKey: "CANCELAMENTO_CONFIRMADO" },
  { stepKey: "CANCELAMENTO_CONFIRMADO", type: "END", messageTemplate: "✅ Agendamento cancelado com sucesso.\n\nPrecisando de qualquer outra coisa, estamos à disposição! 😊" },
  { stepKey: "INFO_EMPRESA", type: "ACTION", messageTemplate: "Carregando informações...", actionType: "CARREGAR_DADOS_EMPRESA", defaultNextStepKey: "EXIBIR_INFO" },
  { stepKey: "EXIBIR_INFO", type: "END", messageTemplate: "📍 {{endereco}}\n⏰ {{horario_funcionamento}}\n📞 {{telefone_contato}}\n\nPara agendar, envie qualquer mensagem!" },
  { stepKey: "FIM", type: "END", messageTemplate: "Obrigado pelo contato! Até logo! 👋" },
];

const TEMPLATE_MENU_INFORMATIVO: FlowStepImportItem[] = [
  {
    stepKey: "MAIN_MENU", type: "MENU",
    messageTemplate: "Olá! Bem-vindo(a)! 👋\nEscolha uma opção:\n\n1️⃣ Nossos serviços\n2️⃣ Endereço e horários\n3️⃣ Falar com atendente\n0️⃣ Encerrar",
    transitions: [
      { trigger: "1", nextStepKey: "LISTAR_SERVICOS", sortOrder: 0 },
      { trigger: "2", nextStepKey: "INFO_EMPRESA", sortOrder: 1 },
      { trigger: "3", nextStepKey: "ATENDENTE", sortOrder: 2 },
      { trigger: "0", nextStepKey: "FIM", sortOrder: 3 },
    ],
  },
  { stepKey: "LISTAR_SERVICOS", type: "ACTION", messageTemplate: "Carregando nossos serviços...", actionType: "LISTAR_SERVICOS", defaultNextStepKey: "FIM_SERVICOS" },
  { stepKey: "FIM_SERVICOS", type: "END", messageTemplate: "{{servicos}}\n\nPara agendamentos ou mais informações, entre em contato! 😊" },
  { stepKey: "INFO_EMPRESA", type: "ACTION", messageTemplate: "Carregando informações...", actionType: "CARREGAR_DADOS_EMPRESA", defaultNextStepKey: "EXIBIR_INFO" },
  { stepKey: "EXIBIR_INFO", type: "END", messageTemplate: "📍 {{endereco}}\n⏰ {{horario_funcionamento}}\n📞 {{telefone_contato}}\n\nAgradecemos seu contato! 💙" },
  { stepKey: "ATENDENTE", type: "END", messageTemplate: "Estamos te transferindo para um atendente. Aguarde um momento! 👨‍💼" },
  { stepKey: "FIM", type: "END", messageTemplate: "Obrigado pelo contato! Até logo! 👋" },
];

const TEMPLATE_AGENDAMENTO_SIMPLES: FlowStepImportItem[] = [
  {
    stepKey: "MAIN_MENU", type: "MENU",
    messageTemplate: "Olá! Bem-vindo(a)! 👋\n\nDeseja agendar um serviço?\n\n1️⃣ Sim, quero agendar\n2️⃣ Informações da empresa\n0️⃣ Encerrar",
    transitions: [
      { trigger: "1", nextStepKey: "COLETAR_NOME", sortOrder: 0 },
      { trigger: "2", nextStepKey: "INFO_EMPRESA", sortOrder: 1 },
      { trigger: "0", nextStepKey: "FIM", sortOrder: 2 },
    ],
  },
  { stepKey: "COLETAR_NOME", type: "INPUT", messageTemplate: "📝 Qual é o seu nome completo?", inputType: "TEXT", sessionDataKey: "cliente_nome", defaultNextStepKey: "BUSCAR_CLIENTE" },
  { stepKey: "BUSCAR_CLIENTE", type: "ACTION", messageTemplate: "Buscando seu cadastro...", actionType: "BUSCAR_OU_CRIAR_CLIENTE", defaultNextStepKey: "LISTAR_SERVICOS" },
  { stepKey: "LISTAR_SERVICOS", type: "ACTION", messageTemplate: "Carregando serviços disponíveis...", actionType: "LISTAR_SERVICOS", defaultNextStepKey: "ESCOLHER_SERVICO" },
  { stepKey: "ESCOLHER_SERVICO", type: "INPUT", messageTemplate: "{{servicos}}\n\nDigite o número do serviço desejado:", inputType: "NUMBER", sessionDataKey: "servico_opcao", defaultNextStepKey: "COLETAR_DATA" },
  { stepKey: "COLETAR_DATA", type: "INPUT", messageTemplate: "📅 Para qual data deseja agendar?\nDigite no formato DD/MM/AAAA (ex: 25/12/2025):", inputType: "DATE", sessionDataKey: "data_agendamento", defaultNextStepKey: "VERIFICAR_DISPONIBILIDADE" },
  { stepKey: "VERIFICAR_DISPONIBILIDADE", type: "ACTION", messageTemplate: "Verificando horários disponíveis...", actionType: "VERIFICAR_DISPONIBILIDADE", defaultNextStepKey: "ESCOLHER_HORARIO" },
  { stepKey: "ESCOLHER_HORARIO", type: "INPUT", messageTemplate: "{{slots}}\n\nDigite o número do horário desejado:", inputType: "NUMBER", sessionDataKey: "slot_opcao", defaultNextStepKey: "CRIAR_AGENDAMENTO" },
  { stepKey: "CRIAR_AGENDAMENTO", type: "ACTION", messageTemplate: "Confirmando seu agendamento...", actionType: "CRIAR_AGENDAMENTO", defaultNextStepKey: "AGENDAMENTO_CONFIRMADO" },
  { stepKey: "AGENDAMENTO_CONFIRMADO", type: "END", messageTemplate: "✅ Agendamento confirmado!\n\nTe aguardamos! Qualquer dúvida, estamos aqui. 😊" },
  { stepKey: "INFO_EMPRESA", type: "ACTION", messageTemplate: "Carregando informações...", actionType: "CARREGAR_DADOS_EMPRESA", defaultNextStepKey: "EXIBIR_INFO" },
  { stepKey: "EXIBIR_INFO", type: "END", messageTemplate: "📍 {{endereco}}\n⏰ {{horario_funcionamento}}\n📞 {{telefone_contato}}" },
  { stepKey: "FIM", type: "END", messageTemplate: "Obrigado pelo contato! Até logo! 👋" },
];

const FLOW_TEMPLATES: Record<string, { name: string; steps: FlowStepImportItem[] }> = {
  agendamento_completo: { name: "Agendamento Completo", steps: TEMPLATE_AGENDAMENTO_COMPLETO },
  menu_informativo: { name: "Menu Informativo", steps: TEMPLATE_MENU_INFORMATIVO },
  agendamento_simples: { name: "Agendamento Simples", steps: TEMPLATE_AGENDAMENTO_SIMPLES },
};

function PainelFlowBuilder({ companyId }: { companyId: string }) {
  const { toast } = useToast();
  const [steps, setSteps] = useState<FlowStep[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<FlowStep | null>(null);
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [templateSelectKey, setTemplateSelectKey] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchSteps = useCallback(async () => {
    setLoading(true);
    try {
      const data = await companiesApi.listSteps(companyId);
      setSteps(data);
    } catch {
      toast({ title: "Erro ao carregar steps", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [companyId, toast]);

  useEffect(() => { fetchSteps(); }, [fetchSteps]);

  const applyImport = async (items: FlowStepImportItem[], label: string) => {
    setImporting(true);
    try {
      const imported = await companiesApi.importSteps(companyId, items);
      setSteps(imported);
      setSelected(null);
      setCreating(false);
      toast({ title: `${imported.length} steps importados — ${label}` });
    } catch (e: any) {
      toast({ title: "Erro ao importar", description: e.message, variant: "destructive" });
    } finally {
      setImporting(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const exported = await companiesApi.exportSteps(companyId);
      const json = JSON.stringify(exported, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `flow-steps-${companyId.slice(0, 8)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: `${exported.length} steps exportados` });
    } catch (e: any) {
      toast({ title: "Erro ao exportar", description: e.message, variant: "destructive" });
    } finally {
      setExporting(false);
    }
  };

  const handleImportFile = async (file: File) => {
    let items: FlowStepImportItem[];
    try {
      items = JSON.parse(await file.text());
    } catch {
      toast({ title: "Arquivo JSON inválido", variant: "destructive" });
      return;
    }
    if (!confirm(`Importar ${items.length} steps do arquivo? Os steps existentes serão substituídos.`)) return;
    await applyImport(items, file.name);
  };

  const handleTemplateSelect = async (value: string) => {
    const t = FLOW_TEMPLATES[value];
    if (!t) return;
    setTemplateSelectKey((k) => k + 1);
    if (!confirm(`Aplicar o template "${t.name}"? Os steps existentes serão substituídos.`)) return;
    await applyImport(t.steps, `template "${t.name}"`);
  };

  const handleSelectStep = (s: FlowStep) => { setSelected(s); setCreating(false); };
  const handleNewStep = () => { setSelected(null); setCreating(true); };

  const handleSaved = (saved: FlowStep) => {
    setSteps((prev) => {
      const idx = prev.findIndex((s) => s.id === saved.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = saved; return next; }
      return [...prev, saved];
    });
    setSelected(saved);
    setCreating(false);
  };

  const handleDeleted = (id: string) => {
    setSteps((prev) => prev.filter((s) => s.id !== id));
    setSelected(null);
    setCreating(false);
  };

  const busy = importing || exporting;

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2 justify-end flex-wrap">
        <Select key={templateSelectKey} onValueChange={handleTemplateSelect}>
          <SelectTrigger className="w-52 h-8 text-xs gap-1.5" disabled={busy}>
            <FileCode2 className="h-3.5 w-3.5 flex-shrink-0" />
            <SelectValue placeholder="Templates prontos..." />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(FLOW_TEMPLATES).map(([key, t]) => (
              <SelectItem key={key} value={key}>{t.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleImportFile(file);
            e.target.value = "";
          }}
        />
        <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => fileInputRef.current?.click()} disabled={busy}>
          {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : <Upload className="h-3.5 w-3.5 mr-1.5" />}
          Importar JSON
        </Button>

        <Button variant="outline" size="sm" className="h-8 text-xs" onClick={handleExport} disabled={busy}>
          {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : <Download className="h-3.5 w-3.5 mr-1.5" />}
          Exportar JSON
        </Button>
      </div>

      {/* Main layout */}
      <div className="flex gap-4 h-[calc(100vh-260px)] min-h-[480px]">
        {/* Steps list */}
        <Card className="w-64 flex-shrink-0 flex flex-col">
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">Steps</CardTitle>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={fetchSteps} disabled={loading}>
                  <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleNewStep}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <Separator />
          <ScrollArea className="flex-1 px-2 py-2">
            {loading && steps.length === 0 && (
              <div className="flex justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            )}
            {!loading && steps.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-6">Nenhum step</p>
            )}
            <div className="space-y-1">
              {steps.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleSelectStep(s)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-lg transition-colors border text-sm",
                    selected?.id === s.id && !creating
                      ? "bg-primary/10 border-primary/30"
                      : "hover:bg-muted/50 border-transparent",
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded border flex-shrink-0", STEP_TYPE_BADGE[s.type])}>
                      {STEP_TYPE_LABELS[s.type]}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-foreground mt-1 truncate">{s.stepKey}</p>
                </button>
              ))}
            </div>
          </ScrollArea>
        </Card>

        {/* Editor panel */}
        <Card className="flex-1 overflow-auto">
          {!selected && !creating ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <GitBranch className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Selecione um step ou clique em + para criar</p>
              </div>
            </div>
          ) : (
            <StepEditor
              companyId={companyId}
              step={creating ? null : selected}
              allSteps={steps}
              onSaved={handleSaved}
              onDeleted={handleDeleted}
            />
          )}
        </Card>
      </div>
    </div>
  );
}

// ─── Setup inicial (sem company cadastrada) ────────────────────────────────────

function PainelSetup({
  erpEmpresaId,
  erpEmpresaNome,
  onCreated,
}: {
  erpEmpresaId: string;
  erpEmpresaNome: string;
  onCreated: (c: Company) => void;
}) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: erpEmpresaNome,
    evolutionInstanceName: erpEmpresaNome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, ""),
    evolutionApiKey: "",
    endereco: "",
    horarioFuncionamento: "",
    telefoneContato: "",
  });

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim() || !form.evolutionInstanceName.trim()) {
      toast({ title: "Nome e instância Evolution são obrigatórios", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const company = await companiesApi.createCompany({
        name: form.name.trim(),
        evolutionInstanceName: form.evolutionInstanceName.trim(),
        evolutionApiKey: form.evolutionApiKey || null,
        erpEmpresaId,
        endereco: form.endereco || null,
        horarioFuncionamento: form.horarioFuncionamento || null,
        telefoneContato: form.telefoneContato || null,
      });
      toast({ title: "Chatbot configurado com sucesso!" });
      onCreated(company);
    } catch (e: any) {
      toast({ title: "Erro ao configurar", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="max-w-lg mx-auto mt-8">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Configurar Chatbot WhatsApp
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Esta empresa ainda não tem um chatbot configurado. Preencha os dados abaixo para ativar.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <Label className="text-xs">Nome da empresa no chatbot <span className="text-destructive">*</span></Label>
          <Input value={form.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Nome da instância Evolution <span className="text-destructive">*</span></Label>
          <Input
            className="font-mono"
            placeholder="ex: musa-spa"
            value={form.evolutionInstanceName}
            onChange={(e) => set("evolutionInstanceName", e.target.value)}
          />
          <p className="text-xs text-muted-foreground">Identificador único da instância no Evolution API. Sem espaços.</p>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Chave API Evolution (opcional)</Label>
          <Input
            type="password"
            placeholder="Deixe em branco para usar a chave global"
            value={form.evolutionApiKey}
            onChange={(e) => set("evolutionApiKey", e.target.value)}
          />
        </div>

        <Separator />

        <div className="space-y-1">
          <Label className="text-xs">Endereço (opcional)</Label>
          <Input placeholder="Rua das Flores, 123 — Bairro, Cidade" value={form.endereco} onChange={(e) => set("endereco", e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Horário de funcionamento (opcional)</Label>
          <Input placeholder="Seg-Sáb 9h-19h" value={form.horarioFuncionamento} onChange={(e) => set("horarioFuncionamento", e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Telefone de contato (opcional)</Label>
          <Input placeholder="11999999999" value={form.telefoneContato} onChange={(e) => set("telefoneContato", e.target.value)} />
        </div>

        <Button className="w-full" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
          Ativar Chatbot
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Card Perfil WhatsApp ─────────────────────────────────────────────────────

function CardPerfilWhatsApp({ companyId }: { companyId: string }) {
  const { toast } = useToast();
  const [profile, setProfile] = useState<WhatsAppProfile>({ name: "", status: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    whatsappApi.getProfile(companyId)
      .then(setProfile)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [companyId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      let pictureBase64: string | undefined;
      if (photoFile) {
        pictureBase64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve((e.target?.result as string).split(",")[1]);
          reader.readAsDataURL(photoFile);
        });
      }
      const saved = await whatsappApi.updateProfile(companyId, {
        name: profile.name,
        status: profile.status,
        ...(pictureBase64 ? { pictureBase64 } : {}),
      });
      setProfile(saved);
      setPhotoFile(null);
      toast({ title: "Perfil atualizado" });
    } catch (e: any) {
      toast({ title: "Erro ao atualizar perfil", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <UserCircle className="h-4 w-4" />
          Perfil do WhatsApp
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {profile.pictureUrl && (
          <div className="flex justify-center">
            <img
              src={profile.pictureUrl}
              alt="Foto de perfil"
              className="w-16 h-16 rounded-full object-cover border"
            />
          </div>
        )}
        <div className="space-y-1">
          <Label className="text-xs">Nome</Label>
          <Input
            value={profile.name}
            onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
            placeholder="Nome do perfil"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Bio / Status</Label>
          <Input
            value={profile.status}
            onChange={(e) => setProfile((p) => ({ ...p, status: e.target.value }))}
            placeholder="Status do WhatsApp"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Foto de perfil</Label>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
          />
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() => photoInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5 mr-1.5" />
              {photoFile ? photoFile.name : "Selecionar imagem"}
            </Button>
            {photoFile && (
              <Button variant="ghost" size="sm" className="text-xs" onClick={() => setPhotoFile(null)}>
                Remover
              </Button>
            )}
          </div>
        </div>
        <Button onClick={handleSave} disabled={saving} size="sm" className="w-full">
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
          Salvar perfil
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Card Privacidade ─────────────────────────────────────────────────────────

function CardPrivacidade({ companyId }: { companyId: string }) {
  const { toast } = useToast();
  const [privacy, setPrivacy] = useState<WhatsAppPrivacy | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    whatsappApi.getPrivacy(companyId)
      .then(setPrivacy)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [companyId]);

  const handleSave = async () => {
    if (!privacy) return;
    setSaving(true);
    try {
      const saved = await whatsappApi.setPrivacy(companyId, privacy);
      setPrivacy(saved);
      toast({ title: "Privacidade atualizada" });
    } catch (e: any) {
      toast({ title: "Erro ao atualizar privacidade", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !privacy) return null;

  const options = ["all", "contacts", "contact_blacklist", "none"] as const;
  const optLabels: Record<string, string> = {
    all: "Todos", contacts: "Contatos", contact_blacklist: "Exceto bloqueados", none: "Ninguém",
  };

  const PrivacyRow = ({ field, label }: { field: keyof WhatsAppPrivacy; label: string }) => (
    <div className="flex items-center justify-between">
      <span className="text-sm">{label}</span>
      <Select
        value={privacy[field]}
        onValueChange={(v) => setPrivacy((p) => p ? { ...p, [field]: v } : p)}
      >
        <SelectTrigger className="w-44 h-8 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>{optLabels[o] ?? o}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Shield className="h-4 w-4" />
          Privacidade
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <PrivacyRow field="profile" label="Foto de perfil" />
        <PrivacyRow field="status" label="Status" />
        <PrivacyRow field="last" label="Visto por último" />
        <PrivacyRow field="online" label="Online" />
        <PrivacyRow field="readreceipts" label="Confirmação de leitura" />
        <PrivacyRow field="groupadd" label="Adicionar a grupos" />
        <Button onClick={handleSave} disabled={saving} size="sm" className="w-full mt-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
          Salvar privacidade
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Configurações da company existente ───────────────────────────────────────

function PainelConfiguracoes({
  company,
  onUpdated,
  onDeleted,
}: {
  company: Company;
  onUpdated: (c: Company) => void;
  onDeleted?: () => void;
}) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [form, setForm] = useState({
    name: company.name,
    evolutionApiKey: company.evolutionApiKey ?? "",
    endereco: company.endereco ?? "",
    horarioFuncionamento: company.horarioFuncionamento ?? "",
    telefoneContato: company.telefoneContato ?? "",
    welcomeStepKey: company.welcomeStepKey,
  });

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast({ title: "Nome obrigatório", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const updated = await companiesApi.updateCompany(company.id, {
        name: form.name.trim(),
        evolutionApiKey: form.evolutionApiKey || null,
        endereco: form.endereco || null,
        horarioFuncionamento: form.horarioFuncionamento || null,
        telefoneContato: form.telefoneContato || null,
        welcomeStepKey: form.welcomeStepKey || null,
      });
      toast({ title: "Configurações salvas" });
      onUpdated(updated);
    } catch (e: any) {
      toast({ title: "Erro ao salvar", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleResetInstance = async () => {
    setResetting(true);
    try {
      await whatsappApi.deleteInstance(company.id);
      toast({ title: "Instância deletada com sucesso" });
      onDeleted?.();
    } catch (e: any) {
      toast({ title: "Erro ao deletar instância", description: e.message, variant: "destructive" });
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="max-w-lg space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Dados da empresa no chatbot</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs">Nome <span className="text-destructive">*</span></Label>
            <Input value={form.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Instância Evolution</Label>
            <Input value={company.evolutionInstanceName} disabled className="font-mono bg-muted" />
            <p className="text-xs text-muted-foreground">Não pode ser alterado após a criação.</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Chave API Evolution (opcional)</Label>
            <Input
              type="password"
              placeholder="Deixe em branco para usar a chave global"
              value={form.evolutionApiKey}
              onChange={(e) => set("evolutionApiKey", e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Step de boas-vindas</Label>
            <Input
              className="font-mono"
              placeholder="MAIN_MENU"
              value={form.welcomeStepKey}
              onChange={(e) => set("welcomeStepKey", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Informações exibidas pelo bot</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs">Endereço</Label>
            <Input placeholder="Rua das Flores, 123 — Bairro, Cidade" value={form.endereco} onChange={(e) => set("endereco", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Horário de funcionamento</Label>
            <Input placeholder="Seg-Sáb 9h-19h" value={form.horarioFuncionamento} onChange={(e) => set("horarioFuncionamento", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Telefone de contato</Label>
            <Input placeholder="11999999999" value={form.telefoneContato} onChange={(e) => set("telefoneContato", e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Button className="w-full" onClick={handleSave} disabled={saving}>
        {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
        Salvar Configurações
      </Button>

      <CardPerfilWhatsApp companyId={company.id} />

      <CardPrivacidade companyId={company.id} />

      <div className="p-3 bg-muted/50 rounded-lg">
        <p className="text-xs text-muted-foreground font-mono break-all">
          <span className="font-sans font-medium text-foreground mr-2">Company ID:</span>
          {company.id}
        </p>
      </div>

      <Card className="border-destructive/40">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-destructive flex items-center gap-2">
            <Trash2 className="h-4 w-4" />
            Zona de Perigo
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" className="w-full" disabled={resetting}>
                {resetting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Resetar instância WhatsApp
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Resetar instância?</AlertDialogTitle>
                <AlertDialogDescription>
                  Isso irá deletar a instância <strong>{company.evolutionInstanceName}</strong> permanentemente.
                  Use apenas em caso de conta banida ou sessão corrompida. Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={handleResetInstance}
                >
                  Sim, deletar instância
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <p className="text-xs text-muted-foreground">
            Use apenas em caso de conta banida ou sessão corrompida.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Página principal ──────────────────────────────────────────────────────────

const Chatbot = () => {
  const { empresa } = useAuth();
  const { toast } = useToast();
  const [company, setCompany] = useState<Company | null>(null);
  const [loadingCompany, setLoadingCompany] = useState(true);

  useEffect(() => {
    if (!empresa) { setLoadingCompany(false); return; }
    companiesApi.findByErpId(empresa.id)
      .then(setCompany)
      .catch(() => {
        toast({ title: "Erro ao carregar configuração do chatbot", variant: "destructive" });
      })
      .finally(() => setLoadingCompany(false));
  }, [empresa?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const companyId = company?.id ?? "";

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Chatbot WhatsApp</h1>
        <p className="text-sm text-muted-foreground mt-1">Atendimento e gestão da conexão WhatsApp</p>
      </div>

      {loadingCompany ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : !company ? (
        <PainelSetup
          erpEmpresaId={empresa!.id}
          erpEmpresaNome={empresa!.nome}
          onCreated={setCompany}
        />
      ) : (
        <Tabs defaultValue="atendimento">
          <TabsList className="mb-4">
            <TabsTrigger value="atendimento" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Atendimento
            </TabsTrigger>
            <TabsTrigger value="whatsapp" className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              WhatsApp
            </TabsTrigger>
            <TabsTrigger value="flow" className="flex items-center gap-2">
              <GitBranch className="h-4 w-4" />
              Flow Builder
            </TabsTrigger>
            <TabsTrigger value="webhook" className="flex items-center gap-2">
              <Bot className="h-4 w-4" />
              Webhook
            </TabsTrigger>
            <TabsTrigger value="configuracoes" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Configurações
            </TabsTrigger>
          </TabsList>

          <TabsContent value="atendimento">
            <PainelAtendimento companyId={companyId} />
          </TabsContent>

          <TabsContent value="whatsapp">
            <PainelWhatsApp companyId={companyId} />
          </TabsContent>

          <TabsContent value="flow">
            <PainelFlowBuilder companyId={companyId} />
          </TabsContent>

          <TabsContent value="webhook">
            <PainelWebhook companyId={companyId} />
          </TabsContent>

          <TabsContent value="configuracoes">
            <PainelConfiguracoes company={company} onUpdated={setCompany} onDeleted={() => setCompany(null)} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

export default Chatbot;
