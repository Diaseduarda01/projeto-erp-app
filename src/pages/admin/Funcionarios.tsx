import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, MoreHorizontal, Pencil, Trash2, UserCog, Users, Loader2, Clock, Ban, Save } from "lucide-react";
import { useFuncionarios, useFuncionarioServicos, useFuncionarioHorariosTrabalho, useFuncionarioBloqueios, useServicos } from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";
import type { Funcionario } from "@/lib/api";

const DIAS_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

const PAPEIS = [
  { value: "ADMIN", label: "Administrador" },
  { value: "GERENTE", label: "Gerente" },
  { value: "ATENDENTE", label: "Atendente" },
];

function badgePapel(papel?: string) {
  if (papel === "ADMIN") return <Badge variant="default">Admin</Badge>;
  if (papel === "GERENTE") return <Badge variant="secondary">Gerente</Badge>;
  return <Badge variant="outline">Atendente</Badge>;
}

// ─── Horários de trabalho dialog ──────────────────────────────────────────────

function HorariosTrabalhoDialog({
  funcionario, open, onClose,
}: { funcionario: Funcionario; open: boolean; onClose: () => void }) {
  const { horarios, upsert, remove, loading } = useFuncionarioHorariosTrabalho(open ? funcionario.id : null);
  const { toast } = useToast();

  const handleToggle = async (diaSemana: number, ativo: boolean) => {
    try {
      if (!ativo) {
        await remove(funcionario.id, diaSemana);
      } else {
        await upsert(funcionario.id, diaSemana, { horaInicio: "08:00", horaFim: "18:00" });
      }
    } catch {
      toast({ title: "Erro ao atualizar horário", variant: "destructive" });
    }
  };

  const handleSave = async (diaSemana: number, horaInicio: string, horaFim: string) => {
    try {
      await upsert(funcionario.id, diaSemana, { horaInicio, horaFim });
      toast({ title: "Horário salvo" });
    } catch {
      toast({ title: "Erro ao salvar", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Horários de Trabalho — {funcionario.nome}</DialogTitle>
          <DialogDescription>Configure os dias e horários de trabalho</DialogDescription>
        </DialogHeader>
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : (
          <div className="space-y-2 py-2">
            {DIAS_SEMANA.map((dia, diaSemana) => {
              const horario = horarios.find((h) => h.diaSemana === diaSemana);
              return (
                <HorarioDiaRowFuncionario
                  key={diaSemana}
                  dia={dia}
                  ativo={!!horario}
                  horaInicio={horario?.horaInicio ?? "08:00"}
                  horaFim={horario?.horaFim ?? "18:00"}
                  onToggle={(v) => handleToggle(diaSemana, v)}
                  onSave={(ini, fim) => handleSave(diaSemana, ini, fim)}
                />
              );
            })}
          </div>
        )}
        <DialogFooter>
          <Button onClick={onClose}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function HorarioDiaRowFuncionario({
  dia, ativo, horaInicio, horaFim, onToggle, onSave,
}: { dia: string; ativo: boolean; horaInicio: string; horaFim: string; onToggle: (v: boolean) => void; onSave: (ini: string, fim: string) => void }) {
  const [ini, setIni] = useState(horaInicio);
  const [fim, setFim] = useState(horaFim);
  return (
    <div className="flex flex-wrap items-center gap-3 p-2 bg-muted/40 rounded-lg">
      <Switch checked={ativo} onCheckedChange={onToggle} />
      <span className="text-sm font-medium w-16">{dia}</span>
      {ativo && (
        <>
          <Input type="time" value={ini} onChange={(e) => setIni(e.target.value)} className="w-28 h-8 text-sm" />
          <span className="text-xs text-muted-foreground">até</span>
          <Input type="time" value={fim} onChange={(e) => setFim(e.target.value)} className="w-28 h-8 text-sm" />
          <Button size="sm" variant="outline" onClick={() => onSave(ini, fim)}>
            <Save className="h-3.5 w-3.5" />
          </Button>
        </>
      )}
      {!ativo && <span className="text-xs text-muted-foreground">Folga</span>}
    </div>
  );
}

// ─── Bloqueios de agenda dialog ───────────────────────────────────────────────

function BloqueiosDialog({
  funcionario, open, onClose,
}: { funcionario: Funcionario; open: boolean; onClose: () => void }) {
  const { bloqueios, create, remove, loading } = useFuncionarioBloqueios(open ? funcionario.id : null);
  const { toast } = useToast();
  const [formData, setFormData] = useState({ data: "", horaInicio: "", horaFim: "", motivo: "" });
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!formData.data) {
      toast({ title: "Informe a data", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await create(funcionario.id, {
        data: formData.data,
        horaInicio: formData.horaInicio || undefined,
        horaFim: formData.horaFim || undefined,
        motivo: formData.motivo || undefined,
      });
      toast({ title: "Bloqueio adicionado" });
      setFormData({ data: "", horaInicio: "", horaFim: "", motivo: "" });
    } catch {
      toast({ title: "Erro ao adicionar bloqueio", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await remove(funcionario.id, id);
      toast({ title: "Bloqueio removido" });
    } catch {
      toast({ title: "Erro ao remover", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Bloqueios — {funcionario.nome}</DialogTitle>
          <DialogDescription>Gerencie folgas e bloqueios de agenda</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1 col-span-2">
              <Label className="text-xs">Data *</Label>
              <Input type="date" value={formData.data} onChange={(e) => setFormData({ ...formData, data: e.target.value })} className="h-8" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Hora início (opcional)</Label>
              <Input type="time" value={formData.horaInicio} onChange={(e) => setFormData({ ...formData, horaInicio: e.target.value })} className="h-8" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Hora fim (opcional)</Label>
              <Input type="time" value={formData.horaFim} onChange={(e) => setFormData({ ...formData, horaFim: e.target.value })} className="h-8" />
            </div>
            <div className="space-y-1 col-span-2">
              <Label className="text-xs">Motivo</Label>
              <Input placeholder="Ex: Consulta médica" value={formData.motivo} onChange={(e) => setFormData({ ...formData, motivo: e.target.value })} className="h-8" />
            </div>
          </div>
          <Button size="sm" onClick={handleCreate} disabled={saving}>
            {saving && <Loader2 className="h-3 w-3 animate-spin mr-1" />}
            <Plus className="h-4 w-4 mr-1" /> Adicionar Bloqueio
          </Button>

          {loading ? (
            <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
          ) : bloqueios.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-4">Nenhum bloqueio cadastrado</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {bloqueios.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">{b.data}</p>
                    <p className="text-xs text-muted-foreground">
                      {b.horaInicio ? `${b.horaInicio} – ${b.horaFim}` : "Dia inteiro"}
                      {b.motivo ? ` · ${b.motivo}` : ""}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleRemove(b.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={onClose}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Especialidades dialog ────────────────────────────────────────────────────

function EspecialidadesDialog({
  funcionario,
  open,
  onClose,
}: {
  funcionario: Funcionario;
  open: boolean;
  onClose: () => void;
}) {
  const { servicos, loading: loadingServicos } = useServicos();
  const { servicos: vinculados, loading: loadingVinculados, addServicos, removeServico } =
    useFuncionarioServicos(open ? funcionario.id : null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const vinculadosIds = new Set(vinculados.map((v) => v.servicoId));

  const handleToggle = async (servicoId: string) => {
    setSaving(true);
    try {
      if (vinculadosIds.has(servicoId)) {
        await removeServico(funcionario.id, servicoId);
      } else {
        await addServicos(funcionario.id, [servicoId]);
      }
    } catch {
      toast({ title: "Erro", description: "Não foi possível atualizar especialidade.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const isLoading = loadingServicos || loadingVinculados;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Especialidades — {funcionario.nome}</DialogTitle>
          <DialogDescription>
            Selecione os serviços que este funcionário pode realizar.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : servicos.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            Nenhum serviço cadastrado.
          </p>
        ) : (
          <div className="space-y-2 py-2 max-h-72 overflow-y-auto pr-1">
            {servicos.map((servico) => (
              <div
                key={servico.id}
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
                onClick={() => !saving && handleToggle(servico.id)}
              >
                <Checkbox
                  checked={vinculadosIds.has(servico.id)}
                  onCheckedChange={() => !saving && handleToggle(servico.id)}
                  disabled={saving}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{servico.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {servico.duracao} min · R$ {Number(servico.preco).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <DialogFooter>
          <Button onClick={onClose}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

const Funcionarios = () => {
  const { funcionarios, total, loading, create, update, remove } = useFuncionarios();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEspecialidadesOpen, setIsEspecialidadesOpen] = useState(false);
  const [isHorariosOpen, setIsHorariosOpen] = useState(false);
  const [isBloqueiosOpen, setIsBloqueiosOpen] = useState(false);
  const [editingFuncionario, setEditingFuncionario] = useState<Funcionario | null>(null);
  const [funcionarioToDelete, setFuncionarioToDelete] = useState<Funcionario | null>(null);
  const [funcionarioEspecialidades, setFuncionarioEspecialidades] = useState<Funcionario | null>(null);
  const [funcionarioHorarios, setFuncionarioHorarios] = useState<Funcionario | null>(null);
  const [funcionarioBloqueios, setFuncionarioBloqueios] = useState<Funcionario | null>(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    senha: "",
    papel: "ATENDENTE",
  });

  const handleOpenDialog = (func?: Funcionario) => {
    if (func) {
      setEditingFuncionario(func);
      setFormData({ nome: func.nome, email: func.email, senha: "", papel: func.papel || "ATENDENTE" });
    } else {
      setEditingFuncionario(null);
      setFormData({ nome: "", email: "", senha: "", papel: "ATENDENTE" });
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.nome.trim() || !formData.email.trim()) {
      toast({ title: "Erro", description: "Nome e e-mail são obrigatórios.", variant: "destructive" });
      return;
    }
    if (!editingFuncionario && !formData.senha.trim()) {
      toast({ title: "Erro", description: "Senha é obrigatória ao criar.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      if (editingFuncionario) {
        const payload: Partial<{ nome: string; email: string; senha: string }> = {
          nome: formData.nome,
          email: formData.email,
        };
        if (formData.senha.trim()) payload.senha = formData.senha;
        await update(editingFuncionario.id, payload);
        toast({ title: "Funcionário atualizado" });
      } else {
        await create({
          nome: formData.nome,
          email: formData.email,
          senha: formData.senha,
          papel: formData.papel,
        });
        toast({ title: "Funcionário criado" });
      }
      setIsDialogOpen(false);
    } catch {
      toast({ title: "Erro", description: "Não foi possível salvar.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!funcionarioToDelete) return;
    try {
      await remove(funcionarioToDelete.id);
      toast({ title: "Funcionário removido" });
      setIsDeleteDialogOpen(false);
      setFuncionarioToDelete(null);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Funcionários</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie a equipe e suas especialidades</p>
        </div>

        <Button onClick={() => handleOpenDialog()}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Funcionário
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-foreground">{total}</p>
              <p className="text-sm text-muted-foreground">Total de Funcionários</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Lista de Funcionários</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead className="hidden sm:table-cell">E-mail</TableHead>
                <TableHead className="hidden md:table-cell">Papel</TableHead>
                <TableHead className="w-[100px]">Especialidades</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {funcionarios.map((func) => (
                <TableRow key={func.id}>
                  <TableCell>
                    <p className="font-medium text-sm">{func.nome}</p>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                    {func.email}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {badgePapel(func.papel)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setFuncionarioEspecialidades(func); setIsEspecialidadesOpen(true); }}
                    >
                      <UserCog className="h-4 w-4 mr-1" />
                      <span className="hidden sm:inline">Gerenciar</span>
                    </Button>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleOpenDialog(func)}>
                          <Pencil className="mr-2 h-4 w-4" /> Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { setFuncionarioHorarios(func); setIsHorariosOpen(true); }}>
                          <Clock className="mr-2 h-4 w-4" /> Horários
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { setFuncionarioBloqueios(func); setIsBloqueiosOpen(true); }}>
                          <Ban className="mr-2 h-4 w-4" /> Bloqueios
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => { setFuncionarioToDelete(func); setIsDeleteDialogOpen(true); }}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {funcionarios.length === 0 && (
            <div className="text-center py-12 text-sm text-muted-foreground">
              Nenhum funcionário cadastrado
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingFuncionario ? "Editar Funcionário" : "Novo Funcionário"}</DialogTitle>
            <DialogDescription>
              {editingFuncionario ? "Atualize as informações do funcionário" : "Cadastre um novo membro da equipe"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nome *</Label>
              <Input
                placeholder="Nome completo"
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>E-mail *</Label>
              <Input
                type="email"
                placeholder="email@exemplo.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>{editingFuncionario ? "Nova Senha (deixe vazio para não alterar)" : "Senha *"}</Label>
              <Input
                type="password"
                placeholder={editingFuncionario ? "••••••••" : "Mínimo 6 caracteres"}
                value={formData.senha}
                onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
              />
            </div>
            {!editingFuncionario && (
              <div className="space-y-2">
                <Label>Papel</Label>
                <Select value={formData.papel} onValueChange={(v) => setFormData({ ...formData, papel: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAPEIS.map((p) => (
                      <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {editingFuncionario ? "Salvar" : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir <strong>{funcionarioToDelete?.nome}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete}>Excluir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Especialidades dialog */}
      {funcionarioEspecialidades && (
        <EspecialidadesDialog
          funcionario={funcionarioEspecialidades}
          open={isEspecialidadesOpen}
          onClose={() => { setIsEspecialidadesOpen(false); setFuncionarioEspecialidades(null); }}
        />
      )}

      {/* Horários de trabalho dialog */}
      {funcionarioHorarios && (
        <HorariosTrabalhoDialog
          funcionario={funcionarioHorarios}
          open={isHorariosOpen}
          onClose={() => { setIsHorariosOpen(false); setFuncionarioHorarios(null); }}
        />
      )}

      {/* Bloqueios de agenda dialog */}
      {funcionarioBloqueios && (
        <BloqueiosDialog
          funcionario={funcionarioBloqueios}
          open={isBloqueiosOpen}
          onClose={() => { setIsBloqueiosOpen(false); setFuncionarioBloqueios(null); }}
        />
      )}
    </div>
  );
};

export default Funcionarios;
