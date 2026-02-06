import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, MoreHorizontal, Send, Eye, Pencil, Trash2, Users, MessageSquare, CheckCircle, Loader2 } from "lucide-react";
import { useCampaigns } from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";
import type { Campaign } from "@/lib/api";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const targetOptions = [
  { value: "ALL", label: "Todos os clientes" },
  { value: "BIRTHDAY", label: "Aniversariantes do mês" },
  { value: "INACTIVE", label: "Clientes inativos (30+ dias)" },
  { value: "VIP", label: "Clientes VIP" },
];

const statusConfig = {
  RASCUNHO: { label: "Rascunho", color: "bg-gray-100 text-gray-700" },
  AGENDADA: { label: "Agendada", color: "bg-blue-100 text-blue-700" },
  ENVIADA: { label: "Enviada", color: "bg-green-100 text-green-700" },
};

const Campanhas = () => {
  const { campaigns, loading, createCampaign, updateCampaign, sendCampaign, deleteCampaign } = useCampaigns();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [previewCampaign, setPreviewCampaign] = useState<Campaign | null>(null);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState<number | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    title: "", message: "", targetAudience: "ALL", scheduledDate: "",
  });

  const filteredCampaigns = campaigns.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || c.status.toUpperCase() === filterStatus.toUpperCase();
    return matchesSearch && matchesStatus;
  });

  const handleOpenDialog = (campaign?: Campaign) => {
    if (campaign) {
      setEditingCampaign(campaign);
      setFormData({
        title: campaign.title, message: campaign.message,
        targetAudience: campaign.targetAudience, scheduledDate: campaign.scheduledDate || "",
      });
    } else {
      setEditingCampaign(null);
      setFormData({ title: "", message: "", targetAudience: "ALL", scheduledDate: "" });
    }
    setIsDialogOpen(true);
  };

  const handleSaveCampaign = async () => {
    setSaving(true);
    try {
      if (editingCampaign) {
        await updateCampaign(editingCampaign.id, formData);
        toast({ title: "Campanha atualizada!" });
      } else {
        await createCampaign(formData);
        toast({ title: "Campanha criada!" });
      }
      setIsDialogOpen(false);
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível salvar.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleSendCampaign = async (campaign: Campaign) => {
    setSending(campaign.id);
    try {
      await sendCampaign(campaign.id);
      toast({ title: "Campanha enviada!", description: `"${campaign.title}" foi enviada com sucesso.` });
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível enviar.", variant: "destructive" });
    } finally {
      setSending(null);
    }
  };

  const handleDeleteCampaign = async (campaign: Campaign) => {
    try {
      await deleteCampaign(campaign.id);
      toast({ title: "Campanha excluída" });
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível excluir.", variant: "destructive" });
    }
  };

  const getStats = () => ({
    total: campaigns.length,
    sent: campaigns.filter((c) => c.status.toUpperCase() === "ENVIADA").length,
    draft: campaigns.filter((c) => c.status.toUpperCase() === "RASCUNHO").length,
    totalSent: campaigns.reduce((acc, c) => acc + (c.recipients || 0), 0),
  });
  const stats = getStats();

  const formatDate = (dateStr: string) => {
    try { return format(new Date(dateStr), "dd/MM/yyyy HH:mm", { locale: ptBR }); }
    catch { return dateStr; }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-medium text-foreground">Campanhas</h1>
          <p className="text-muted-foreground mt-1">Crie e gerencie campanhas de WhatsApp</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="gold" onClick={() => handleOpenDialog()}><Plus className="mr-2 h-4 w-4" />Nova Campanha</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-serif">{editingCampaign ? "Editar Campanha" : "Nova Campanha"}</DialogTitle>
              <DialogDescription>Configure sua campanha de marketing</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Nome da campanha</Label>
                <Input placeholder="Ex: Promoção de Verão" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Público-alvo</Label>
                <Select value={formData.targetAudience} onValueChange={(v) => setFormData({ ...formData, targetAudience: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {targetOptions.map((opt) => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Mensagem</Label>
                <Textarea placeholder="Digite sua mensagem..." value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} rows={5} />
                <p className="text-xs text-muted-foreground">Use {"{nome}"} para personalizar com o nome do cliente</p>
              </div>
              <div className="space-y-2">
                <Label>Agendar envio (opcional)</Label>
                <Input type="datetime-local" value={formData.scheduledDate} onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button variant="gold" onClick={handleSaveCampaign} disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Salvar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center"><MessageSquare className="h-6 w-6 text-primary" /></div>
          <div><p className="text-2xl font-serif font-medium">{stats.total}</p><p className="text-sm text-muted-foreground">Total</p></div>
        </CardContent></Card>
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center"><CheckCircle className="h-6 w-6 text-green-500" /></div>
          <div><p className="text-2xl font-serif font-medium">{stats.sent}</p><p className="text-sm text-muted-foreground">Enviadas</p></div>
        </CardContent></Card>
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-gray-500/10 rounded-lg flex items-center justify-center"><Pencil className="h-6 w-6 text-gray-500" /></div>
          <div><p className="text-2xl font-serif font-medium">{stats.draft}</p><p className="text-sm text-muted-foreground">Rascunhos</p></div>
        </CardContent></Card>
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center"><Users className="h-6 w-6 text-blue-500" /></div>
          <div><p className="text-2xl font-serif font-medium">{stats.totalSent}</p><p className="text-sm text-muted-foreground">Msgs Enviadas</p></div>
        </CardContent></Card>
      </div>

      <Card className="shadow-card">
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <CardTitle className="font-serif">Lista de Campanhas</CardTitle>
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {Object.entries(statusConfig).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>Campanha</TableHead>
              <TableHead className="hidden md:table-cell">Público</TableHead>
              <TableHead className="text-center">Enviados</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {filteredCampaigns.map((c) => {
                const statusKey = c.status.toUpperCase() as keyof typeof statusConfig;
                return (
                <TableRow key={c.id}>
                  <TableCell>
                    <div><p className="font-medium">{c.title}</p><p className="text-sm text-muted-foreground line-clamp-1">{c.message}</p></div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{targetOptions.find((o) => o.value === c.targetAudience)?.label}</TableCell>
                  <TableCell className="text-center">{c.recipients || 0}</TableCell>
                  <TableCell><Badge className={statusConfig[statusKey]?.color || "bg-gray-100 text-gray-700"}>{statusConfig[statusKey]?.label || c.status}</Badge></TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setPreviewCampaign(c); setIsPreviewOpen(true); }}><Eye className="mr-2 h-4 w-4" />Visualizar</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenDialog(c)}><Pencil className="mr-2 h-4 w-4" />Editar</DropdownMenuItem>
                        {statusKey !== "ENVIADA" && (
                          <DropdownMenuItem onClick={() => handleSendCampaign(c)} disabled={sending === c.id}>
                            {sending === c.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}Enviar Agora
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteCampaign(c)}><Trash2 className="mr-2 h-4 w-4" />Excluir</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
              })}
            </TableBody>
          </Table>
          {filteredCampaigns.length === 0 && <div className="text-center py-12 text-muted-foreground">Nenhuma campanha encontrada</div>}
        </CardContent>
      </Card>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif">{previewCampaign?.title}</DialogTitle>
            <DialogDescription>Pré-visualização da mensagem</DialogDescription>
          </DialogHeader>
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <p className="whitespace-pre-wrap">{previewCampaign?.message.replace("{nome}", "Maria Silva")}</p>
          </div>
          <div className="text-sm text-muted-foreground">
            <p>Público: {targetOptions.find((o) => o.value === previewCampaign?.targetAudience)?.label}</p>
            {previewCampaign?.scheduledDate && <p>Agendado: {formatDate(previewCampaign.scheduledDate)}</p>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Campanhas;
