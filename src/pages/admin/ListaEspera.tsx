import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, MoreHorizontal, Check, Trash2, Loader2, ListChecks, Clock } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useListaEspera, useClientes, useServicos, useFuncionarios } from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";

const ListaEspera = () => {
  const { lista, total, loading, error, refetch, create, atender, remove } = useListaEspera(false);
  const { clientes } = useClientes();
  const { servicos } = useServicos();
  const { funcionarios } = useFuncionarios();
  const { toast } = useToast();

  const [tab, setTab] = useState<"pendentes" | "todas">("pendentes");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    clienteId: "",
    servicoId: "",
    funcionarioId: "",
    dataDesejada: "",
  });

  const filtradas = tab === "pendentes" ? lista.filter((i) => !i.atendida) : lista;

  const handleSave = async () => {
    if (!formData.clienteId || !formData.servicoId || !formData.dataDesejada) {
      toast({ title: "Erro", description: "Cliente, serviço e data são obrigatórios.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await create({
        clienteId: formData.clienteId,
        servicoId: formData.servicoId,
        funcionarioId: formData.funcionarioId || undefined,
        dataDesejada: formData.dataDesejada,
      });
      toast({ title: "Adicionado à lista de espera" });
      setIsDialogOpen(false);
      setFormData({ clienteId: "", servicoId: "", funcionarioId: "", dataDesejada: "" });
    } catch {
      toast({ title: "Erro", description: "Não foi possível adicionar.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleAtender = async (id: string) => {
    try {
      await atender(id);
      toast({ title: "Marcado como atendido" });
    } catch {
      toast({ title: "Erro", description: "Não foi possível atualizar.", variant: "destructive" });
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await remove(id);
      toast({ title: "Removido da lista" });
    } catch {
      toast({ title: "Erro", description: "Não foi possível remover.", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const pendentes = lista.filter((i) => !i.atendida).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Lista de Espera</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie clientes aguardando atendimento</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Adicionar à Espera
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-10 h-10 bg-orange-500/10 rounded-lg flex items-center justify-center">
              <Clock className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-semibold">{pendentes}</p>
              <p className="text-sm text-muted-foreground">Aguardando</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <ListChecks className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-semibold">{total}</p>
              <p className="text-sm text-muted-foreground">Total registros</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <Tabs value={tab} onValueChange={(v) => setTab(v as "pendentes" | "todas")}>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Registros</CardTitle>
              <TabsList>
                <TabsTrigger value="pendentes">Pendentes</TabsTrigger>
                <TabsTrigger value="todas">Todas</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value={tab} className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead className="hidden sm:table-cell">Serviço</TableHead>
                    <TableHead className="hidden md:table-cell">Funcionário</TableHead>
                    <TableHead className="hidden md:table-cell">Data Desejada</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtradas.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm">{item.cliente?.nome ?? "—"}</p>
                          <p className="text-xs text-muted-foreground">{item.cliente?.telefone}</p>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm">
                        {item.servico?.nome ?? "—"}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {item.funcionario?.nome ?? "Qualquer"}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm">
                        {format(parseISO(item.dataDesejada), "dd/MM/yyyy", { locale: ptBR })}
                      </TableCell>
                      <TableCell>
                        {item.atendida ? (
                          <Badge variant="secondary" className="bg-green-100 text-green-700">Atendido</Badge>
                        ) : (
                          <Badge variant="outline" className="text-orange-600 border-orange-300">Aguardando</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {!item.atendida && (
                              <DropdownMenuItem onClick={() => handleAtender(item.id)}>
                                <Check className="mr-2 h-4 w-4" /> Marcar Atendido
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleRemove(item.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Remover
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filtradas.length === 0 && (
                <div className="text-center py-12 text-sm text-muted-foreground">
                  {tab === "pendentes" ? "Nenhum cliente na fila de espera" : "Nenhum registro encontrado"}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardHeader>
        <CardContent />
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adicionar à Lista de Espera</DialogTitle>
            <DialogDescription>Registre um cliente que aguarda atendimento</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Cliente *</Label>
              <Select value={formData.clienteId} onValueChange={(v) => setFormData({ ...formData, clienteId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Serviço *</Label>
              <Select value={formData.servicoId} onValueChange={(v) => setFormData({ ...formData, servicoId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o serviço" />
                </SelectTrigger>
                <SelectContent>
                  {servicos.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Funcionário preferido</Label>
              <Select value={formData.funcionarioId} onValueChange={(v) => setFormData({ ...formData, funcionarioId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Qualquer disponível" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Qualquer disponível</SelectItem>
                  {funcionarios.map((f) => (
                    <SelectItem key={f.id} value={f.id}>{f.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Data desejada *</Label>
              <Input
                type="date"
                value={formData.dataDesejada}
                onChange={(e) => setFormData({ ...formData, dataDesejada: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ListaEspera;
