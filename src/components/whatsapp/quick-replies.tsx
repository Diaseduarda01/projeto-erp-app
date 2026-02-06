import { useState } from "react";
import {
  MessageSquare,
  Plus,
  Edit,
  Trash2,
  Zap,
  Copy,
  GripVertical,
  ChevronRight,
  Search,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface QuickReply {
  id: number;
  shortcut: string;
  title: string;
  content: string;
  category: string;
  usageCount: number;
}

// Categorias de respostas rápidas para SPA
const categories = [
  { value: "saudacao", label: "Saudação", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  { value: "agendamento", label: "Agendamento", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  { value: "servicos", label: "Serviços", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  { value: "precos", label: "Preços", color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
  { value: "horario", label: "Horário", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
  { value: "localizacao", label: "Localização", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  { value: "outro", label: "Outro", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400" },
];

// Respostas rápidas padrão para SPA
export const defaultQuickReplies: Omit<QuickReply, "id" | "usageCount">[] = [
  {
    shortcut: "/ola",
    title: "Saudação inicial",
    content: "Olá! 👋 Seja bem-vindo(a) ao Musa SPA! Como posso ajudar você hoje?",
    category: "saudacao",
  },
  {
    shortcut: "/horario",
    title: "Horário de funcionamento",
    content: "🕐 Nosso horário de funcionamento:\n\nSegunda a Sexta: 8h às 20h\nSábado: 8h às 18h\nDomingo: Fechado\n\nQuer agendar um horário?",
    category: "horario",
  },
  {
    shortcut: "/servicos",
    title: "Lista de serviços",
    content: "💆‍♀️ Conheça nossos serviços:\n\n• Massagem Relaxante\n• Massagem Modeladora\n• Limpeza de Pele\n• Drenagem Linfática\n• Day SPA\n\nQual serviço te interessa?",
    category: "servicos",
  },
  {
    shortcut: "/agendar",
    title: "Como agendar",
    content: "📅 Para agendar seu horário, me informe:\n\n1️⃣ Qual serviço deseja?\n2️⃣ Data de preferência\n3️⃣ Horário de preferência\n\nVou verificar a disponibilidade!",
    category: "agendamento",
  },
  {
    shortcut: "/confirmar",
    title: "Confirmar agendamento",
    content: "✅ Agendamento confirmado!\n\n🗓 Data: [DATA]\n⏰ Horário: [HORARIO]\n💆 Serviço: [SERVICO]\n\nLembramos que pedimos confirmação com 24h de antecedência. Até lá! 💜",
    category: "agendamento",
  },
  {
    shortcut: "/local",
    title: "Endereço",
    content: "📍 Nossa localização:\n\n[ENDERECO]\n\n🅿️ Estacionamento próprio\n\nEnvio a localização no Google Maps? 🗺",
    category: "localizacao",
  },
  {
    shortcut: "/pix",
    title: "Pagamento PIX",
    content: "💳 Formas de pagamento:\n\n✅ PIX\n✅ Cartão de Crédito/Débito\n✅ Dinheiro\n\n🔑 Chave PIX: [CHAVE_PIX]",
    category: "precos",
  },
  {
    shortcut: "/obrigado",
    title: "Agradecimento",
    content: "Obrigada pelo contato! 💜\n\nFicou com alguma dúvida? Estou à disposição!\n\nMusa SPA 🌸",
    category: "saudacao",
  },
];

interface QuickReplyItemProps {
  reply: QuickReply;
  onSelect?: (reply: QuickReply) => void;
  onEdit?: (reply: QuickReply) => void;
  onDelete?: (reply: QuickReply) => void;
  onCopy?: (reply: QuickReply) => void;
  compact?: boolean;
}

function QuickReplyItem({
  reply,
  onSelect,
  onEdit,
  onDelete,
  onCopy,
  compact = false,
}: QuickReplyItemProps) {
  const category = categories.find((c) => c.value === reply.category);

  return (
    <div
      className={cn(
        "group flex items-start gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer",
        compact && "p-2"
      )}
      onClick={() => onSelect?.(reply)}
    >
      {!compact && (
        <div className="mt-1 opacity-0 group-hover:opacity-100 cursor-grab">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <code className="text-xs font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded">
            {reply.shortcut}
          </code>
          {category && (
            <Badge variant="secondary" className={cn("text-[10px]", category.color)}>
              {category.label}
            </Badge>
          )}
        </div>
        <p className="text-sm font-medium truncate">{reply.title}</p>
        {!compact && (
          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
            {reply.content}
          </p>
        )}
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {onCopy && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={(e) => {
                  e.stopPropagation();
                  onCopy(reply);
                }}
              >
                <Copy className="h-3 w-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copiar</TooltipContent>
          </Tooltip>
        )}
        {onEdit && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(reply);
            }}
          >
            <Edit className="h-3 w-3" />
          </Button>
        )}
        {onDelete && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive hover:text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(reply);
            }}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        )}
      </div>
    </div>
  );
}

// Manager de respostas rápidas
interface QuickReplyManagerProps {
  replies: QuickReply[];
  onAdd: (reply: Omit<QuickReply, "id" | "usageCount">) => void;
  onEdit: (reply: QuickReply) => void;
  onDelete: (id: number) => void;
  onSelect?: (reply: QuickReply) => void;
}

export function QuickReplyManager({
  replies,
  onAdd,
  onEdit,
  onDelete,
  onSelect,
}: QuickReplyManagerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingReply, setEditingReply] = useState<QuickReply | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    shortcut: "",
    title: "",
    content: "",
    category: "outro",
  });

  const filteredReplies = replies.filter((reply) => {
    const matchesSearch =
      reply.shortcut.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reply.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reply.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || reply.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleOpenDialog = (reply?: QuickReply) => {
    if (reply) {
      setEditingReply(reply);
      setFormData({
        shortcut: reply.shortcut,
        title: reply.title,
        content: reply.content,
        category: reply.category,
      });
    } else {
      setEditingReply(null);
      setFormData({ shortcut: "/", title: "", content: "", category: "outro" });
    }
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (editingReply) {
      onEdit({ ...editingReply, ...formData });
    } else {
      onAdd(formData);
    }
    setDialogOpen(false);
  };

  const handleCopy = (reply: QuickReply) => {
    navigator.clipboard.writeText(reply.content);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <Zap className="h-4 w-4 text-primary" />
            </div>
            <CardTitle className="text-base">Respostas Rápidas</CardTitle>
          </div>
          <Button size="sm" onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 mr-1" />
            Nova
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filtros */}
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por atalho ou conteúdo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-9"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[140px] h-9">
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Lista */}
        <ScrollArea className="h-[350px]">
          <div className="space-y-2 pr-4">
            {filteredReplies.map((reply) => (
              <QuickReplyItem
                key={reply.id}
                reply={reply}
                onSelect={onSelect}
                onEdit={() => handleOpenDialog(reply)}
                onDelete={() => onDelete(reply.id)}
                onCopy={handleCopy}
              />
            ))}
            {filteredReplies.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Nenhuma resposta encontrada</p>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Dialog de criação/edição */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {editingReply ? "Editar Resposta Rápida" : "Nova Resposta Rápida"}
              </DialogTitle>
              <DialogDescription>
                Use o atalho no chat para inserir a resposta automaticamente
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Atalho</Label>
                  <Input
                    value={formData.shortcut}
                    onChange={(e) =>
                      setFormData({ ...formData, shortcut: e.target.value })
                    }
                    placeholder="/atalho"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    Comece com / para ativar
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Categoria</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(v) => setFormData({ ...formData, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Título</Label>
                <Input
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Título descritivo"
                />
              </div>

              <div className="space-y-2">
                <Label>Conteúdo da Mensagem</Label>
                <Textarea
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  placeholder="Digite o conteúdo da resposta..."
                  rows={6}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                disabled={!formData.shortcut || !formData.title || !formData.content}
              >
                Salvar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}

// Popup de sugestões de respostas rápidas (para usar no input do chat)
interface QuickReplySuggestionsProps {
  replies: QuickReply[];
  query: string;
  onSelect: (reply: QuickReply) => void;
  visible: boolean;
}

export function QuickReplySuggestions({
  replies,
  query,
  onSelect,
  visible,
}: QuickReplySuggestionsProps) {
  if (!visible || !query.startsWith("/")) return null;

  const searchTerm = query.slice(1).toLowerCase();
  const suggestions = replies.filter(
    (r) =>
      r.shortcut.toLowerCase().includes(searchTerm) ||
      r.title.toLowerCase().includes(searchTerm)
  );

  if (suggestions.length === 0) return null;

  return (
    <div className="absolute bottom-full left-0 right-0 mb-2 bg-card border rounded-lg shadow-lg max-h-[200px] overflow-y-auto">
      {suggestions.slice(0, 5).map((reply) => (
        <button
          key={reply.id}
          onClick={() => onSelect(reply)}
          className="w-full flex items-center gap-2 p-2 hover:bg-muted text-left"
        >
          <code className="text-xs bg-primary/10 text-primary px-1 rounded">
            {reply.shortcut}
          </code>
          <span className="text-sm truncate">{reply.title}</span>
          <ChevronRight className="h-3 w-3 ml-auto text-muted-foreground" />
        </button>
      ))}
    </div>
  );
}
