import { useState } from "react";
import { 
  MessageSquare, 
  Image, 
  FileText, 
  Video, 
  Link, 
  Copy, 
  Edit, 
  Trash2, 
  Plus,
  Check,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface CampaignTemplate {
  id: number;
  name: string;
  category: "promocao" | "aniversario" | "lembrete" | "reativacao" | "agradecimento" | "custom";
  type: "text" | "image" | "document" | "video";
  content: string;
  mediaUrl?: string;
  variables: string[];
  usageCount: number;
  createdAt: string;
}

const categoryConfig = {
  promocao: { label: "Promoção", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  aniversario: { label: "Aniversário", color: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400" },
  lembrete: { label: "Lembrete", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  reativacao: { label: "Reativação", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
  agradecimento: { label: "Agradecimento", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  custom: { label: "Personalizado", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400" },
};

const typeIcons = {
  text: MessageSquare,
  image: Image,
  document: FileText,
  video: Video,
};

// Templates pré-definidos para SPA
export const defaultTemplates: Omit<CampaignTemplate, "id" | "usageCount" | "createdAt">[] = [
  {
    name: "Promoção Mensal",
    category: "promocao",
    type: "text",
    content: "Olá {{nome}}! 🌟\n\nTemos uma promoção especial para você este mês:\n\n✨ {{descricao_promo}}\n\nVálido até {{data_fim}}.\n\nAgende agora pelo nosso WhatsApp!\n\nMusa SPA 💆‍♀️",
    variables: ["nome", "descricao_promo", "data_fim"],
  },
  {
    name: "Feliz Aniversário",
    category: "aniversario",
    type: "text",
    content: "🎂 Parabéns {{nome}}! 🎉\n\nO Musa SPA deseja um feliz aniversário!\n\nPara comemorar, temos um presente especial: {{desconto}}% de desconto em qualquer serviço durante este mês.\n\nAgende seu momento de relaxamento! 💝",
    variables: ["nome", "desconto"],
  },
  {
    name: "Lembrete de Agendamento",
    category: "lembrete",
    type: "text",
    content: "Olá {{nome}}! 📅\n\nLembramos que você tem um agendamento conosco:\n\n🗓 Data: {{data}}\n⏰ Horário: {{horario}}\n💆 Serviço: {{servico}}\n\nConfirmamos sua presença?\n\nMusa SPA 💜",
    variables: ["nome", "data", "horario", "servico"],
  },
  {
    name: "Reativação de Cliente",
    category: "reativacao",
    type: "text",
    content: "Olá {{nome}}! 💜\n\nSentimos sua falta no Musa SPA!\n\nJá faz {{dias}} dias desde sua última visita. Que tal retomar seu ritual de autocuidado?\n\nTemos novidades esperando por você! ✨\n\nAgende agora e ganhe {{beneficio}}.",
    variables: ["nome", "dias", "beneficio"],
  },
  {
    name: "Agradecimento Pós-Serviço",
    category: "agradecimento",
    type: "text",
    content: "Olá {{nome}}! 🌸\n\nObrigada por escolher o Musa SPA!\n\nEsperamos que você tenha gostado do seu {{servico}}.\n\nSua opinião é muito importante para nós. Avalie sua experiência: {{link_avaliacao}}\n\nTe esperamos em breve! 💕",
    variables: ["nome", "servico", "link_avaliacao"],
  },
];

interface TemplateCardProps {
  template: CampaignTemplate;
  onSelect?: (template: CampaignTemplate) => void;
  onEdit?: (template: CampaignTemplate) => void;
  onDelete?: (template: CampaignTemplate) => void;
  onDuplicate?: (template: CampaignTemplate) => void;
  selected?: boolean;
  compact?: boolean;
}

export function TemplateCard({
  template,
  onSelect,
  onEdit,
  onDelete,
  onDuplicate,
  selected,
  compact = false,
}: TemplateCardProps) {
  const Icon = typeIcons[template.type];
  const category = categoryConfig[template.category];

  return (
    <Card
      className={cn(
        "cursor-pointer transition-all hover:shadow-md",
        selected && "ring-2 ring-primary",
        compact && "p-2"
      )}
      onClick={() => onSelect?.(template)}
    >
      <CardHeader className={cn("pb-2", compact && "p-2")}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-muted">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className={cn("text-sm", compact && "text-xs")}>
                {template.name}
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className={cn("text-[10px]", category.color)}>
                  {category.label}
                </Badge>
                {template.usageCount > 0 && (
                  <span className="text-[10px] text-muted-foreground">
                    {template.usageCount}x usado
                  </span>
                )}
              </div>
            </div>
          </div>
          {selected && <Check className="h-5 w-5 text-primary" />}
        </div>
      </CardHeader>
      {!compact && (
        <CardContent className="pt-0">
          <p className="text-xs text-muted-foreground line-clamp-3 mb-3">
            {template.content}
          </p>
          {template.variables.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {template.variables.map((variable) => (
                <code
                  key={variable}
                  className="text-[10px] px-1.5 py-0.5 bg-muted rounded"
                >
                  {`{{${variable}}}`}
                </code>
              ))}
            </div>
          )}
          <div className="flex gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(template);
                }}
              >
                <Edit className="h-3 w-3" />
              </Button>
            )}
            {onDuplicate && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2"
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicate(template);
                }}
              >
                <Copy className="h-3 w-3" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-destructive hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(template);
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

interface TemplateLibraryProps {
  templates: CampaignTemplate[];
  onSelectTemplate: (template: CampaignTemplate) => void;
  selectedTemplateId?: number;
  showCreateButton?: boolean;
  onCreateTemplate?: () => void;
}

export function TemplateLibrary({
  templates,
  onSelectTemplate,
  selectedTemplateId,
  showCreateButton = true,
  onCreateTemplate,
}: TemplateLibraryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || template.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="flex gap-2">
        <Input
          placeholder="Buscar template..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1"
        />
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            {Object.entries(categoryConfig).map(([key, { label }]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {showCreateButton && (
          <Button onClick={onCreateTemplate}>
            <Plus className="h-4 w-4 mr-2" />
            Novo
          </Button>
        )}
      </div>

      {/* Grid de templates */}
      <ScrollArea className="h-[400px]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-4">
          {filteredTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={onSelectTemplate}
              selected={selectedTemplateId === template.id}
            />
          ))}
        </div>
        {filteredTemplates.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Nenhum template encontrado</p>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

// Dialog para criar/editar template
interface TemplateEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template?: CampaignTemplate;
  onSave: (template: Omit<CampaignTemplate, "id" | "usageCount" | "createdAt">) => void;
}

export function TemplateEditorDialog({
  open,
  onOpenChange,
  template,
  onSave,
}: TemplateEditorDialogProps) {
  const [name, setName] = useState(template?.name || "");
  const [category, setCategory] = useState<CampaignTemplate["category"]>(template?.category || "custom");
  const [type, setType] = useState<CampaignTemplate["type"]>(template?.type || "text");
  const [content, setContent] = useState(template?.content || "");

  // Extrai variáveis do conteúdo
  const extractVariables = (text: string): string[] => {
    const regex = /\{\{(\w+)\}\}/g;
    const matches = text.matchAll(regex);
    return [...new Set([...matches].map((m) => m[1]))];
  };

  const handleSave = () => {
    onSave({
      name,
      category,
      type,
      content,
      variables: extractVariables(content),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{template ? "Editar Template" : "Novo Template"}</DialogTitle>
          <DialogDescription>
            Use {`{{variavel}}`} para inserir campos dinâmicos no conteúdo
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nome do Template</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Promoção de Verão"
              />
            </div>
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryConfig).map(([key, { label }]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Tipo de Mensagem</Label>
            <div className="flex gap-2">
              {Object.entries(typeIcons).map(([key, Icon]) => (
                <Button
                  key={key}
                  variant={type === key ? "default" : "outline"}
                  size="sm"
                  onClick={() => setType(key as any)}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Conteúdo da Mensagem</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Digite o conteúdo da mensagem..."
              rows={8}
            />
          </div>

          {extractVariables(content).length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Variáveis detectadas:</Label>
              <div className="flex flex-wrap gap-1">
                {extractVariables(content).map((variable) => (
                  <Badge key={variable} variant="secondary" className="text-xs">
                    {`{{${variable}}}`}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!name || !content}>
            Salvar Template
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
