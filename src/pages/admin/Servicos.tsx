import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Clock, DollarSign, Sparkles, Loader2 } from "lucide-react";
import { useServices, useCategories } from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";
import type { SpaService } from "@/lib/api";

const defaultCategories = ["Facial", "Corporal", "Massagem", "Depilação", "Estética", "Bem-estar"];

const Servicos = () => {
  const { services, loading, createService, updateService, toggleServiceActive, deleteService } = useServices();
  const { data: categories } = useCategories();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<SpaService | null>(null);
  const [serviceToDelete, setServiceToDelete] = useState<SpaService | null>(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "", description: "", category: "", duration: 60, price: 0, active: true,
  });

  const allCategories = categories || defaultCategories;

  const filteredServices = services.filter((service) => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || service.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleOpenDialog = (service?: SpaService) => {
    if (service) {
      setEditingService(service);
      setFormData({
        name: service.name, description: service.description || "", category: service.category,
        duration: service.duration, price: service.price, active: service.active,
      });
    } else {
      setEditingService(null);
      setFormData({ name: "", description: "", category: "", duration: 60, price: 0, active: true });
    }
    setIsDialogOpen(true);
  };

  const handleSaveService = async () => {
    setSaving(true);
    try {
      if (editingService) {
        await updateService(editingService.id, formData);
        toast({ title: "Serviço atualizado", description: "As informações foram salvas." });
      } else {
        await createService(formData);
        toast({ title: "Serviço criado", description: "O novo serviço foi adicionado." });
      }
      setIsDialogOpen(false);
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível salvar.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async () => {
    if (serviceToDelete) {
      try {
        await deleteService(serviceToDelete.id);
        toast({ title: "Serviço removido", description: "O serviço foi excluído." });
        setIsDeleteDialogOpen(false);
        setServiceToDelete(null);
      } catch (error) {
        toast({ title: "Erro", description: "Não foi possível remover.", variant: "destructive" });
      }
    }
  };

  const handleToggleActive = async (service: SpaService) => {
    try {
      await toggleServiceActive(service.id);
      toast({ title: service.active ? "Serviço desativado" : "Serviço ativado" });
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível alterar.", variant: "destructive" });
    }
  };

  const formatPrice = (price: number) => price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const formatDuration = (minutes: number) => minutes >= 60 ? `${Math.floor(minutes / 60)}h${minutes % 60 > 0 ? ` ${minutes % 60}min` : ""}` : `${minutes}min`;

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-medium text-foreground">Serviços</h1>
          <p className="text-muted-foreground mt-1">Gerencie os serviços oferecidos</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="gold" onClick={() => handleOpenDialog()}><Plus className="mr-2 h-4 w-4" />Novo Serviço</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif">{editingService ? "Editar Serviço" : "Novo Serviço"}</DialogTitle>
              <DialogDescription>{editingService ? "Atualize as informações" : "Cadastre um novo serviço"}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Nome do serviço</Label>
                <Input placeholder="Ex: Limpeza de Pele" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Textarea placeholder="Descreva o serviço" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Categoria</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      {allCategories.map((cat) => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Duração (min)</Label>
                  <Input type="number" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Preço (R$)</Label>
                <Input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })} />
              </div>
              <div className="flex items-center justify-between">
                <Label>Serviço ativo</Label>
                <Switch checked={formData.active} onCheckedChange={(checked) => setFormData({ ...formData, active: checked })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button variant="gold" onClick={handleSaveService} disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {editingService ? "Salvar" : "Cadastrar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center"><Sparkles className="h-6 w-6 text-primary" /></div>
          <div><p className="text-2xl font-serif font-medium">{services.length}</p><p className="text-sm text-muted-foreground">Total</p></div>
        </CardContent></Card>
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center"><DollarSign className="h-6 w-6 text-green-500" /></div>
          <div><p className="text-2xl font-serif font-medium">{services.filter(s => s.active).length}</p><p className="text-sm text-muted-foreground">Ativos</p></div>
        </CardContent></Card>
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center"><Clock className="h-6 w-6 text-blue-500" /></div>
          <div><p className="text-2xl font-serif font-medium">{new Set(services.map(s => s.category)).size}</p><p className="text-sm text-muted-foreground">Categorias</p></div>
        </CardContent></Card>
      </div>

      <Card className="shadow-card">
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <CardTitle className="font-serif">Lista de Serviços</CardTitle>
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {allCategories.map((cat) => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Serviço</TableHead>
                <TableHead className="hidden md:table-cell">Categoria</TableHead>
                <TableHead className="text-center">Duração</TableHead>
                <TableHead className="text-right">Preço</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredServices.map((service) => (
                <TableRow key={service.id}>
                  <TableCell>
                    <div><p className="font-medium">{service.name}</p><p className="text-sm text-muted-foreground line-clamp-1">{service.description}</p></div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell"><Badge variant="outline">{service.category}</Badge></TableCell>
                  <TableCell className="text-center">{formatDuration(service.duration)}</TableCell>
                  <TableCell className="text-right font-medium">{formatPrice(service.price)}</TableCell>
                  <TableCell className="text-center">
                    <Switch checked={service.active} onCheckedChange={() => handleToggleActive(service)} />
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleOpenDialog(service)}><Pencil className="mr-2 h-4 w-4" />Editar</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => { setServiceToDelete(service); setIsDeleteDialogOpen(true); }}>
                          <Trash2 className="mr-2 h-4 w-4" />Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredServices.length === 0 && <div className="text-center py-12 text-muted-foreground">Nenhum serviço encontrado</div>}
        </CardContent>
      </Card>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>Tem certeza que deseja excluir <strong>{serviceToDelete?.name}</strong>?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDeleteService}>Excluir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Servicos;
