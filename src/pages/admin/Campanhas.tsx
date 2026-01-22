import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Megaphone, Users, Calendar, Pencil, Trash2, Send, Clock, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

interface Campaign {
  id: number;
  title: string;
  message: string;
  status: "enviada" | "agendada" | "rascunho";
  targetAudience: string;
  sentDate?: string;
  scheduledDate?: string;
  recipients: number;
  opens: number;
}

const targetAudiences = [
  { value: "all", label: "Todas as clientes" },
  { value: "active", label: "Clientes ativas" },
  { value: "inactive30", label: "Sem visitas há 30 dias" },
  { value: "inactive60", label: "Sem visitas há 60 dias" },
  { value: "vip", label: "Clientes VIP" },
];

const initialCampaigns: Campaign[] = [
  {
    id: 1,
    title: "Promoção de Verão",
    message: "Aproveite 20% de desconto em todos os tratamentos faciais!",
    status: "enviada",
    targetAudience: "all",
    sentDate: "20/01/2026",
    recipients: 45,
    opens: 38,
  },
  {
    id: 2,
    title: "Lançamento Detox",
    message: "Conheça nosso novo tratamento de Detox Facial Premium!",
    status: "agendada",
    targetAudience: "active",
    scheduledDate: "25/01/2026",
    recipients: 120,
    opens: 0,
  },
  {
    id: 3,
    title: "Aniversário Musa",
    message: "Comemore conosco! Condições especiais para você.",
    status: "rascunho",
    targetAudience: "vip",
    recipients: 0,
    opens: 0,
  },
];

const Campanhas = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>(initialCampaigns);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [viewingCampaign, setViewingCampaign] = useState<Campaign | null>(null);
  const [campaignToDelete, setCampaignToDelete] = useState<Campaign | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    targetAudience: "",
    scheduledDate: "",
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "enviada":
        return "bg-green-100 text-green-700";
      case "agendada":
        return "bg-blue-100 text-blue-700";
      case "rascunho":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "enviada":
        return "Enviada";
      case "agendada":
        return "Agendada";
      case "rascunho":
        return "Rascunho";
      default:
        return status;
    }
  };

  const getAudienceLabel = (value: string) => {
    return targetAudiences.find((a) => a.value === value)?.label || value;
  };

  const handleOpenDialog = (campaign?: Campaign) => {
    if (campaign) {
      setEditingCampaign(campaign);
      setFormData({
        title: campaign.title,
        message: campaign.message,
        targetAudience: campaign.targetAudience,
        scheduledDate: campaign.scheduledDate || "",
      });
    } else {
      setEditingCampaign(null);
      setFormData({
        title: "",
        message: "",
        targetAudience: "",
        scheduledDate: "",
      });
    }
    setIsDialogOpen(true);
  };

  const handleSaveCampaign = (asDraft: boolean) => {
    const today = new Date().toLocaleDateString("pt-BR");
    
    if (editingCampaign) {
      setCampaigns(
        campaigns.map((c) =>
          c.id === editingCampaign.id
            ? {
                ...c,
                title: formData.title,
                message: formData.message,
                targetAudience: formData.targetAudience,
                scheduledDate: formData.scheduledDate,
                status: asDraft ? "rascunho" : formData.scheduledDate ? "agendada" : c.status,
              }
            : c
        )
      );
    } else {
      const estimatedRecipients = formData.targetAudience === "all" ? 156 : 
                                   formData.targetAudience === "active" ? 120 : 
                                   formData.targetAudience === "vip" ? 25 : 45;
      
      const newCampaign: Campaign = {
        id: Math.max(...campaigns.map((c) => c.id), 0) + 1,
        title: formData.title,
        message: formData.message,
        targetAudience: formData.targetAudience,
        status: asDraft ? "rascunho" : formData.scheduledDate ? "agendada" : "rascunho",
        scheduledDate: formData.scheduledDate || undefined,
        recipients: asDraft ? 0 : estimatedRecipients,
        opens: 0,
      };
      setCampaigns([...campaigns, newCampaign]);
    }
    setIsDialogOpen(false);
  };

  const handleDeleteCampaign = () => {
    if (campaignToDelete) {
      setCampaigns(campaigns.filter((c) => c.id !== campaignToDelete.id));
      setIsDeleteDialogOpen(false);
      setCampaignToDelete(null);
    }
  };

  const handleViewCampaign = (campaign: Campaign) => {
    setViewingCampaign(campaign);
    setIsViewDialogOpen(true);
  };

  const handleSendNow = (campaign: Campaign) => {
    const today = new Date().toLocaleDateString("pt-BR");
    setCampaigns(
      campaigns.map((c) =>
        c.id === campaign.id
          ? {
              ...c,
              status: "enviada" as const,
              sentDate: today,
              recipients: c.recipients || 50,
            }
          : c
      )
    );
  };

  const sentCampaigns = campaigns.filter((c) => c.status === "enviada").length;
  const scheduledCampaigns = campaigns.filter((c) => c.status === "agendada").length;
  const totalDelivered = campaigns
    .filter((c) => c.status === "enviada")
    .reduce((acc, c) => acc + c.recipients, 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-medium text-foreground">Campanhas</h1>
          <p className="text-muted-foreground mt-1">
            Crie e gerencie campanhas promocionais via WhatsApp
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="gold" onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Nova Campanha
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-serif">
                {editingCampaign ? "Editar Campanha" : "Nova Campanha"}
              </DialogTitle>
              <DialogDescription>
                {editingCampaign
                  ? "Atualize as informações da campanha"
                  : "Crie uma nova campanha para enviar aos seus clientes"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Título da Campanha</Label>
                <Input
                  placeholder="Ex: Promoção de Verão"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Mensagem</Label>
                <Textarea
                  placeholder="Digite a mensagem que será enviada..."
                  rows={4}
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Público-alvo</Label>
                <Select
                  value={formData.targetAudience}
                  onValueChange={(value) =>
                    setFormData({ ...formData, targetAudience: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o público" />
                  </SelectTrigger>
                  <SelectContent>
                    {targetAudiences.map((audience) => (
                      <SelectItem key={audience.value} value={audience.value}>
                        {audience.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Data de envio (opcional)</Label>
                <Input
                  type="datetime-local"
                  value={formData.scheduledDate}
                  onChange={(e) =>
                    setFormData({ ...formData, scheduledDate: e.target.value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Deixe em branco para salvar como rascunho
                </p>
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => handleSaveCampaign(true)}>
                Salvar Rascunho
              </Button>
              <Button variant="gold" onClick={() => handleSaveCampaign(false)}>
                <Send className="mr-2 h-4 w-4" />
                {formData.scheduledDate ? "Agendar Envio" : "Salvar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Megaphone className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-serif font-medium text-foreground">{sentCampaigns}</p>
                <p className="text-sm text-muted-foreground">Campanhas Enviadas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-serif font-medium text-foreground">{totalDelivered}</p>
                <p className="text-sm text-muted-foreground">Mensagens Entregues</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-serif font-medium text-foreground">{scheduledCampaigns}</p>
                <p className="text-sm text-muted-foreground">Agendadas</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Campaigns List */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="font-serif">Suas Campanhas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {campaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-muted/50 rounded-lg"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-foreground">{campaign.title}</h3>
                    <Badge className={cn("text-xs", getStatusColor(campaign.status))}>
                      {getStatusLabel(campaign.status)}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-1">
                    {campaign.message}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {getAudienceLabel(campaign.targetAudience)}
                    </span>
                    {campaign.status === "enviada" && (
                      <>
                        <span>•</span>
                        <span>Enviada em {campaign.sentDate}</span>
                        <span>•</span>
                        <span>{campaign.recipients} destinatários</span>
                        <span>•</span>
                        <span>{campaign.opens} aberturas</span>
                      </>
                    )}
                    {campaign.status === "agendada" && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Agendada para {campaign.scheduledDate}
                        </span>
                        <span>•</span>
                        <span>{campaign.recipients} destinatários</span>
                      </>
                    )}
                    {campaign.status === "rascunho" && <span>Rascunho não enviado</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewCampaign(campaign)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenDialog(campaign)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  {campaign.status !== "enviada" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSendNow(campaign)}
                    >
                      <Send className="h-4 w-4 text-green-600" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCampaignToDelete(campaign);
                      setIsDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
            {campaigns.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Nenhuma campanha criada ainda</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* View Campaign Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif">Detalhes da Campanha</DialogTitle>
          </DialogHeader>
          {viewingCampaign && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-medium">{viewingCampaign.title}</h3>
                <Badge className={cn("text-xs", getStatusColor(viewingCampaign.status))}>
                  {getStatusLabel(viewingCampaign.status)}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Mensagem</p>
                <p className="text-sm bg-muted p-3 rounded-lg">{viewingCampaign.message}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Público-alvo</p>
                  <p className="font-medium">{getAudienceLabel(viewingCampaign.targetAudience)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Destinatários</p>
                  <p className="font-medium">{viewingCampaign.recipients}</p>
                </div>
                {viewingCampaign.status === "enviada" && (
                  <>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Data de Envio</p>
                      <p className="font-medium">{viewingCampaign.sentDate}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Aberturas</p>
                      <p className="font-medium">{viewingCampaign.opens}</p>
                    </div>
                  </>
                )}
                {viewingCampaign.status === "agendada" && (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Agendada para</p>
                    <p className="font-medium">{viewingCampaign.scheduledDate}</p>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Fechar
            </Button>
            <Button
              variant="gold"
              onClick={() => {
                setIsViewDialogOpen(false);
                if (viewingCampaign) handleOpenDialog(viewingCampaign);
              }}
            >
              Editar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir a campanha "{campaignToDelete?.title}"?
              Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDeleteCampaign}>
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Campanhas;
