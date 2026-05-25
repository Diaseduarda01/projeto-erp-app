import { useState, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus, MoreHorizontal, Calendar as CalendarIcon, Clock, User, Check,
  ChevronLeft, ChevronRight, Loader2, LayoutGrid, RefreshCw,
} from "lucide-react";
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth,
  addMonths, subMonths, startOfWeek, endOfWeek, parseISO,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useAgendamentos, useClientes, useServicos, useSalas, useFuncionarios } from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";
import type { Agendamento } from "@/lib/api";

const statusConfig = {
  AGENDADO:  { label: "Agendado",  color: "bg-blue-100 text-blue-700 border-blue-200" },
  CONCLUIDO: { label: "Concluído", color: "bg-green-100 text-green-700 border-green-200" },
  CANCELADO: { label: "Cancelado", color: "bg-red-100 text-red-700 border-red-200" },
};

function formatHora(hora: string) {
  if (!hora) return "--";
  // API já retorna "HH:mm"; garante compatibilidade caso venha ISO completo
  return hora.length > 5 ? hora.substring(11, 16) : hora;
}

const HORARIOS = ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00"];

const agendamentoSchema = z.object({
  clienteId:    z.string().min(1, "Selecione um cliente"),
  servicoId:    z.string().min(1, "Selecione um serviço"),
  funcionarioId: z.string().min(1, "Selecione um funcionário"),
  salaId:       z.string().min(1, "Selecione uma sala"),
  data:         z.string().min(1, "Informe a data"),
  horaInicio:   z.string().min(1, "Selecione um horário"),
});

type AgendamentoFormData = z.infer<typeof agendamentoSchema>;

const Agendamentos = () => {
  const { agendamentos, loading, criar, cancelar, concluir, reagendar } = useAgendamentos();
  const { clientes } = useClientes();
  const { servicos } = useServicos();
  const { salas } = useSalas();
  const { funcionarios } = useFuncionarios();

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isReagendarOpen, setIsReagendarOpen] = useState(false);
  const [agendamentoReagendar, setAgendamentoReagendar] = useState<Agendamento | null>(null);
  const [reagendarData, setReagendarData] = useState({ data: "", horaInicio: "", motivoReagendamento: "" });
  const [saving, setSaving] = useState(false);
  const [savingReagendar, setSavingReagendar] = useState(false);
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const { toast } = useToast();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<AgendamentoFormData>({
    resolver: zodResolver(agendamentoSchema),
    defaultValues: {
      clienteId: "",
      servicoId: "",
      funcionarioId: "",
      salaId: "",
      data: format(new Date(), "yyyy-MM-dd"),
      horaInicio: "",
    },
  });

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const agendamentosByDate = useMemo(() => {
    const map = new Map<string, Agendamento[]>();
    agendamentos.forEach((a) => {
      const key = a.data.split('T')[0];
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(a);
    });
    return map;
  }, [agendamentos]);

  const selectedDayAgendamentos = useMemo(() => {
    return agendamentosByDate.get(format(selectedDate, "yyyy-MM-dd")) || [];
  }, [selectedDate, agendamentosByDate]);

  const stats = useMemo(() => ({
    hoje: agendamentos.filter((a) => a.data.split('T')[0] === format(new Date(), "yyyy-MM-dd")).length,
    agendados: agendamentos.filter((a) => a.status === "AGENDADO").length,
    concluidos: agendamentos.filter((a) => a.status === "CONCLUIDO").length,
  }), [agendamentos]);

  const onSubmit = async (data: AgendamentoFormData) => {
    setSaving(true);
    try {
      await criar({
        clienteId: data.clienteId,
        servicoIds: [data.servicoId],
        funcionarioId: data.funcionarioId,
        salaId: data.salaId,
        data: data.data,
        horaInicio: data.horaInicio,
      });
      toast({ title: "Agendamento criado!" });
      setIsDialogOpen(false);
      reset({ clienteId: "", servicoId: "", funcionarioId: "", salaId: "", data: format(selectedDate, "yyyy-MM-dd"), horaInicio: "" });
    } catch (err: any) {
      const msg = err?.message || "Não foi possível criar o agendamento.";
      toast({ title: "Erro ao criar agendamento", description: msg, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleCancelar = async (id: string) => {
    try {
      await cancelar(id);
      toast({ title: "Agendamento cancelado" });
    } catch {
      toast({ title: "Erro", description: "Não foi possível cancelar.", variant: "destructive" });
    }
  };

  const handleConcluir = async (id: string) => {
    try {
      await concluir(id);
      toast({ title: "Agendamento concluído" });
    } catch {
      toast({ title: "Erro", description: "Não foi possível concluir.", variant: "destructive" });
    }
  };

  const handleOpenDialog = () => {
    reset({ clienteId: "", servicoId: "", funcionarioId: "", salaId: "", data: format(selectedDate, "yyyy-MM-dd"), horaInicio: "" });
    setIsDialogOpen(true);
  };

  const handleOpenReagendar = (apt: Agendamento) => {
    setAgendamentoReagendar(apt);
    setReagendarData({ data: apt.data, horaInicio: apt.horaInicio ?? "", motivoReagendamento: "" });
    setIsReagendarOpen(true);
  };

  const handleReagendar = async () => {
    if (!agendamentoReagendar || !reagendarData.data || !reagendarData.horaInicio) {
      toast({ title: "Informe data e horário", variant: "destructive" });
      return;
    }
    setSavingReagendar(true);
    try {
      await reagendar(agendamentoReagendar.id, {
        data: reagendarData.data,
        horaInicio: reagendarData.horaInicio,
        motivoReagendamento: reagendarData.motivoReagendamento || undefined,
      });
      toast({ title: "Agendamento reagendado" });
      setIsReagendarOpen(false);
    } catch {
      toast({ title: "Erro ao reagendar", variant: "destructive" });
    } finally {
      setSavingReagendar(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const FieldError = ({ name }: { name: keyof typeof errors }) =>
    errors[name] ? <p className="text-xs text-destructive mt-1">{errors[name]?.message}</p> : null;

  const DialogForm = (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button onClick={handleOpenDialog}>
          <Plus className="mr-2 h-4 w-4" />Novo Agendamento
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo Agendamento</DialogTitle>
          <DialogDescription>Preencha os dados para criar um agendamento</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Cliente *</Label>
                <Controller
                  name="clienteId"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={errors.clienteId ? "border-destructive" : ""}>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {clientes.map((c) => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError name="clienteId" />
              </div>
              <div className="space-y-1">
                <Label>Serviço *</Label>
                <Controller
                  name="servicoId"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={errors.servicoId ? "border-destructive" : ""}>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {servicos.map((s) => (
                          <SelectItem key={s.id} value={s.id}>{s.nome} ({s.duracao}min)</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError name="servicoId" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Funcionário *</Label>
                <Controller
                  name="funcionarioId"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={errors.funcionarioId ? "border-destructive" : ""}>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {funcionarios.map((f) => <SelectItem key={f.id} value={f.id}>{f.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError name="funcionarioId" />
              </div>
              <div className="space-y-1">
                <Label>Sala *</Label>
                <Controller
                  name="salaId"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={errors.salaId ? "border-destructive" : ""}>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {salas.map((s) => <SelectItem key={s.id} value={s.id}>{s.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError name="salaId" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Data *</Label>
                <Controller
                  name="data"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="date"
                      {...field}
                      className={errors.data ? "border-destructive" : ""}
                    />
                  )}
                />
                <FieldError name="data" />
              </div>
              <div className="space-y-1">
                <Label>Horário *</Label>
                <Controller
                  name="horaInicio"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={errors.horaInicio ? "border-destructive" : ""}>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {HORARIOS.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError name="horaInicio" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Agendar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Agendamentos</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie os agendamentos</p>
        </div>
        {DialogForm}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-6 flex items-center gap-4">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center"><CalendarIcon className="h-5 w-5 text-primary" /></div>
          <div><p className="text-2xl font-semibold">{stats.hoje}</p><p className="text-sm text-muted-foreground">Hoje</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-6 flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center"><Clock className="h-5 w-5 text-blue-500" /></div>
          <div><p className="text-2xl font-semibold">{stats.agendados}</p><p className="text-sm text-muted-foreground">Agendados</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-6 flex items-center gap-4">
          <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center"><Check className="h-5 w-5 text-green-500" /></div>
          <div><p className="text-2xl font-semibold">{stats.concluidos}</p><p className="text-sm text-muted-foreground">Concluídos</p></div>
        </CardContent></Card>
      </div>

      <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "calendar" | "list")}>
        <TabsList>
          <TabsTrigger value="calendar" className="gap-2"><CalendarIcon className="h-4 w-4" />Calendário</TabsTrigger>
          <TabsTrigger value="list" className="gap-2"><LayoutGrid className="h-4 w-4" />Lista</TabsTrigger>
        </TabsList>

        <TabsContent value="calendar" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="capitalize text-base font-semibold">
                    {format(currentMonth, "MMMM yyyy", { locale: ptBR })}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => { setCurrentMonth(new Date()); setSelectedDate(new Date()); }}>Hoje</Button>
                    <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}><ChevronLeft className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}><ChevronRight className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1">
                  {["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map((d) => (
                    <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
                  ))}
                  {calendarDays.map((day, i) => {
                    const key = format(day, "yyyy-MM-dd");
                    const dayApts = agendamentosByDate.get(key) || [];
                    const isSelected = isSameDay(day, selectedDate);
                    const isToday = isSameDay(day, new Date());
                    const isCurrentMonth = isSameMonth(day, currentMonth);
                    return (
                      <button
                        key={i}
                        onClick={() => setSelectedDate(day)}
                        className={cn(
                          "relative p-2 min-h-[72px] text-left rounded-lg border transition-colors",
                          isSelected ? "bg-primary/10 border-primary" : "hover:bg-muted border-transparent",
                          !isCurrentMonth && "opacity-40"
                        )}
                      >
                        <span className={cn(
                          "text-xs font-medium",
                          isToday && "bg-primary text-white rounded-full w-5 h-5 flex items-center justify-center"
                        )}>
                          {format(day, "d")}
                        </span>
                        {dayApts.length > 0 && (
                          <div className="mt-1 space-y-0.5">
                            {dayApts.slice(0, 2).map((a) => (
                              <div key={a.id} className={cn("text-xs px-1 py-0.5 rounded truncate", statusConfig[a.status]?.color)}>
                                {formatHora(a.horaInicio)} {a.pedido?.cliente?.nome?.split(" ")[0]}
                              </div>
                            ))}
                            {dayApts.length > 2 && <div className="text-xs text-muted-foreground">+{dayApts.length - 2}</div>}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold capitalize">
                  {format(selectedDate, "EEEE, dd 'de' MMMM", { locale: ptBR })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedDayAgendamentos.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <CalendarIcon className="h-10 w-10 mx-auto mb-2 opacity-30" />
                    <p>Nenhum agendamento</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedDayAgendamentos
                      .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))
                      .map((apt) => (
                        <div key={apt.id} className="p-3 rounded-lg border">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                <User className="h-4 w-4 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium text-sm">{apt.pedido?.cliente?.nome ?? "—"}</p>
                                <p className="text-xs text-muted-foreground">
                                  {apt.pedido?.servicos?.map((s) => s.servico.nome).join(", ") ?? "—"}
                                </p>
                              </div>
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {apt.status === "AGENDADO" && (
                                  <>
                                    <DropdownMenuItem onClick={() => handleConcluir(apt.id)}>
                                      <Check className="mr-2 h-4 w-4" />Concluir
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleOpenReagendar(apt)}>
                                      <RefreshCw className="mr-2 h-4 w-4" />Reagendar
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className="text-destructive" onClick={() => handleCancelar(apt.id)}>
                                      Cancelar
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatHora(apt.horaInicio)}</span>
                            <span>{apt.sala?.nome ?? "—"}</span>
                            <span>{apt.funcionario?.nome ?? "—"}</span>
                            <Badge className={cn("text-xs", statusConfig[apt.status]?.color)}>
                              {statusConfig[apt.status]?.label}
                            </Badge>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="list" className="mt-4">
          <Card>
            <CardHeader><CardTitle className="text-base font-semibold">Todos os Agendamentos</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {agendamentos
                  .sort((a, b) => `${a.data}${a.horaInicio}`.localeCompare(`${b.data}${b.horaInicio}`))
                  .map((apt) => (
                    <div key={apt.id} className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{apt.pedido?.cliente?.nome ?? "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {apt.pedido?.servicos?.map((s) => s.servico.nome).join(", ") ?? "—"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right hidden sm:block">
                        <p className="text-sm font-medium">{format(parseISO(apt.data), "dd/MM/yyyy")}</p>
                        <p className="text-xs text-muted-foreground">{formatHora(apt.horaInicio)} · {apt.sala?.nome ?? "—"}</p>
                      </div>
                      <Badge className={cn(statusConfig[apt.status]?.color)}>
                        {statusConfig[apt.status]?.label}
                      </Badge>
                      {apt.status === "AGENDADO" && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleConcluir(apt.id)}>Concluir</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenReagendar(apt)}>
                              <RefreshCw className="mr-2 h-4 w-4" />Reagendar
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => handleCancelar(apt.id)}>Cancelar</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  ))}
                {agendamentos.length === 0 && (
                  <div className="text-center py-12 text-sm text-muted-foreground">Nenhum agendamento encontrado</div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Reagendar dialog */}
      <Dialog open={isReagendarOpen} onOpenChange={setIsReagendarOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Reagendar</DialogTitle>
            <DialogDescription>
              Informe a nova data e horário para {agendamentoReagendar?.pedido?.cliente?.nome}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nova data *</Label>
              <Input
                type="date"
                value={reagendarData.data}
                onChange={(e) => setReagendarData({ ...reagendarData, data: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Novo horário *</Label>
              <Select value={reagendarData.horaInicio} onValueChange={(v) => setReagendarData({ ...reagendarData, horaInicio: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {HORARIOS.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Motivo (opcional)</Label>
              <Input
                placeholder="Ex: Solicitação do cliente"
                value={reagendarData.motivoReagendamento}
                onChange={(e) => setReagendarData({ ...reagendarData, motivoReagendamento: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReagendarOpen(false)}>Cancelar</Button>
            <Button onClick={handleReagendar} disabled={savingReagendar}>
              {savingReagendar && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Reagendar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Agendamentos;
