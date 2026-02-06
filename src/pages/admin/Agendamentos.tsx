import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Plus, MoreHorizontal, Calendar as CalendarIcon, Clock, User, Check, ChevronLeft, ChevronRight, Loader2, LayoutGrid } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths, startOfWeek, endOfWeek, parseISO, addWeeks, subWeeks } from "date-fns";
import { WeeklyCalendar, MiniCalendar } from "@/components/calendar";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useAppointments, useClients, useServices, useRooms, useTimeSlots } from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";
import type { Appointment } from "@/lib/api";

const statusConfig = {
  PENDENTE: { label: "Pendente", color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  CONFIRMADO: { label: "Confirmado", color: "bg-green-100 text-green-700 border-green-200" },
  REALIZADO: { label: "Realizado", color: "bg-blue-100 text-blue-700 border-blue-200" },
  CANCELADO: { label: "Cancelado", color: "bg-red-100 text-red-700 border-red-200" },
};

const Agendamentos = () => {
  const { appointments, loading, createAppointment, updateAppointmentStatus, refetch } = useAppointments();
  const { clients } = useClients();
  const { services } = useServices();
  const { data: rooms } = useRooms();
  const { data: timeSlots } = useTimeSlots();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [currentWeek, setCurrentWeek] = useState<Date>(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<"calendar" | "week" | "list">("calendar");
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    clientId: 0, serviceId: 0, date: format(new Date(), "yyyy-MM-dd"), time: "", room: "", notes: "",
  });

  // Calcula os dias do mês atual para exibição no calendário
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentMonth]);

  // Agrupa agendamentos por data
  const appointmentsByDate = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    appointments.forEach((apt) => {
      const key = apt.date;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(apt);
    });
    return map;
  }, [appointments]);

  // Agendamentos do dia selecionado
  const selectedDayAppointments = useMemo(() => {
    const key = format(selectedDate, "yyyy-MM-dd");
    return appointmentsByDate.get(key) || [];
  }, [selectedDate, appointmentsByDate]);

  // Estatísticas
  const stats = useMemo(() => ({
    today: appointments.filter((a) => a.date === format(new Date(), "yyyy-MM-dd")).length,
    confirmed: appointments.filter((a) => a.status === "CONFIRMADO").length,
    pending: appointments.filter((a) => a.status === "PENDENTE").length,
  }), [appointments]);

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handlePrevWeek = () => setCurrentWeek(subWeeks(currentWeek, 1));
  const handleNextWeek = () => setCurrentWeek(addWeeks(currentWeek, 1));
  const handleToday = () => {
    setCurrentMonth(new Date());
    setCurrentWeek(new Date());
    setSelectedDate(new Date());
  };

  const handleDayClick = (day: Date) => {
    setSelectedDate(day);
    if (!isSameMonth(day, currentMonth)) {
      setCurrentMonth(day);
    }
  };

  const handleSaveAppointment = async () => {
    if (!formData.clientId || !formData.serviceId || !formData.date || !formData.time || !formData.room) {
      toast({ title: "Erro", description: "Preencha todos os campos obrigatórios.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await createAppointment({
        clientId: formData.clientId,
        serviceId: formData.serviceId,
        date: formData.date,
        time: formData.time,
        room: formData.room,
        notes: formData.notes,
      });
      toast({ title: "Agendamento criado!", description: "O agendamento foi salvo com sucesso." });
      setIsDialogOpen(false);
      setFormData({ clientId: 0, serviceId: 0, date: format(selectedDate, "yyyy-MM-dd"), time: "", room: "", notes: "" });
      refetch();
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível criar o agendamento.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (apt: Appointment, status: string) => {
    try {
      await updateAppointmentStatus(apt.id, status);
      toast({ title: "Status atualizado!", description: `Agendamento ${statusConfig[status as keyof typeof statusConfig]?.label}` });
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível atualizar o status.", variant: "destructive" });
    }
  };

  const formatTime = (time: string) => time?.substring(0, 5) || time;

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-medium text-foreground">Agendamentos</h1>
          <p className="text-muted-foreground mt-1">Gerencie os agendamentos do spa</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="gold" onClick={() => setFormData({ ...formData, date: format(selectedDate, "yyyy-MM-dd") })}>
              <Plus className="mr-2 h-4 w-4" />Novo Agendamento
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif">Novo Agendamento</DialogTitle>
              <DialogDescription>Preencha os dados para agendar um serviço</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Cliente *</Label>
                <Select value={String(formData.clientId || "")} onValueChange={(v) => setFormData({ ...formData, clientId: parseInt(v) })}>
                  <SelectTrigger><SelectValue placeholder="Selecione o cliente" /></SelectTrigger>
                  <SelectContent>
                    {clients.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Serviço *</Label>
                <Select value={String(formData.serviceId || "")} onValueChange={(v) => setFormData({ ...formData, serviceId: parseInt(v) })}>
                  <SelectTrigger><SelectValue placeholder="Selecione o serviço" /></SelectTrigger>
                  <SelectContent>
                    {services.filter(s => s.active).map((s) => (
                      <SelectItem key={s.id} value={String(s.id)}>
                        {s.name} - R$ {s.price.toFixed(2)} ({s.duration}min)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Data *</Label>
                  <Input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Horário *</Label>
                  <Select value={formData.time} onValueChange={(v) => setFormData({ ...formData, time: v })}>
                    <SelectTrigger><SelectValue placeholder="Horário" /></SelectTrigger>
                    <SelectContent>
                      {(timeSlots || ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"]).map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Sala *</Label>
                <Select value={formData.room} onValueChange={(v) => setFormData({ ...formData, room: v })}>
                  <SelectTrigger><SelectValue placeholder="Selecione a sala" /></SelectTrigger>
                  <SelectContent>
                    {(rooms || ["Sala 1", "Sala 2", "Sala 3"]).map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Observações</Label>
                <Input placeholder="Observações opcionais" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button variant="gold" onClick={handleSaveAppointment} disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Agendar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center"><CalendarIcon className="h-6 w-6 text-primary" /></div>
          <div><p className="text-2xl font-serif font-medium">{stats.today}</p><p className="text-sm text-muted-foreground">Hoje</p></div>
        </CardContent></Card>
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center"><Check className="h-6 w-6 text-green-500" /></div>
          <div><p className="text-2xl font-serif font-medium">{stats.confirmed}</p><p className="text-sm text-muted-foreground">Confirmados</p></div>
        </CardContent></Card>
        <Card className="shadow-card"><CardContent className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center"><Clock className="h-6 w-6 text-yellow-500" /></div>
          <div><p className="text-2xl font-serif font-medium">{stats.pending}</p><p className="text-sm text-muted-foreground">Pendentes</p></div>
        </CardContent></Card>
      </div>

      {/* Calendar and List View */}
      <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "calendar" | "week" | "list")}>
        <TabsList>
          <TabsTrigger value="calendar" className="gap-2"><CalendarIcon className="h-4 w-4" />Mensal</TabsTrigger>
          <TabsTrigger value="week" className="gap-2"><LayoutGrid className="h-4 w-4" />Semanal</TabsTrigger>
          <TabsTrigger value="list" className="gap-2"><Clock className="h-4 w-4" />Lista</TabsTrigger>
        </TabsList>

        <TabsContent value="calendar" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Calendar */}
            <Card className="lg:col-span-2 shadow-card">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-serif capitalize">
                    {format(currentMonth, "MMMM yyyy", { locale: ptBR })}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleToday}>Hoje</Button>
                    <Button variant="ghost" size="icon" onClick={handlePrevMonth}><ChevronLeft className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={handleNextMonth}><ChevronRight className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1">
                  {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => (
                    <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">{day}</div>
                  ))}
                  {calendarDays.map((day, i) => {
                    const dayKey = format(day, "yyyy-MM-dd");
                    const dayAppointments = appointmentsByDate.get(dayKey) || [];
                    const isSelected = isSameDay(day, selectedDate);
                    const isToday = isSameDay(day, new Date());
                    const isCurrentMonth = isSameMonth(day, currentMonth);
                    
                    return (
                      <button
                        key={i}
                        onClick={() => handleDayClick(day)}
                        className={cn(
                          "relative p-2 min-h-[80px] text-left rounded-lg border transition-colors",
                          isSelected ? "bg-primary/10 border-primary" : "hover:bg-muted border-transparent",
                          !isCurrentMonth && "opacity-40"
                        )}
                      >
                        <span className={cn(
                          "text-sm font-medium",
                          isToday && "bg-primary text-white rounded-full w-6 h-6 flex items-center justify-center"
                        )}>
                          {format(day, "d")}
                        </span>
                        {dayAppointments.length > 0 && (
                          <div className="mt-1 space-y-1">
                            {dayAppointments.slice(0, 2).map((apt) => (
                              <div
                                key={apt.id}
                                className={cn(
                                  "text-xs px-1 py-0.5 rounded truncate",
                                  statusConfig[apt.status as keyof typeof statusConfig]?.color || "bg-gray-100"
                                )}
                              >
                                {formatTime(apt.time)} {apt.clientName?.split(" ")[0]}
                              </div>
                            ))}
                            {dayAppointments.length > 2 && (
                              <div className="text-xs text-muted-foreground">
                                +{dayAppointments.length - 2} mais
                              </div>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Day Detail */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="font-serif text-lg capitalize">
                  {format(selectedDate, "EEEE, dd 'de' MMMM", { locale: ptBR })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedDayAppointments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CalendarIcon className="h-12 w-12 mx-auto mb-2 opacity-30" />
                    <p>Nenhum agendamento</p>
                    <Button variant="outline" size="sm" className="mt-4" onClick={() => {
                      setFormData({ ...formData, date: format(selectedDate, "yyyy-MM-dd") });
                      setIsDialogOpen(true);
                    }}>
                      <Plus className="h-4 w-4 mr-2" />Agendar
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedDayAppointments
                      .sort((a, b) => a.time.localeCompare(b.time))
                      .map((apt) => (
                        <div key={apt.id} className="p-3 rounded-lg border bg-card hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                <User className="h-4 w-4 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium text-sm">{apt.clientName}</p>
                                <p className="text-xs text-muted-foreground">{apt.serviceName}</p>
                              </div>
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleStatusChange(apt, "CONFIRMADO")}>
                                  <Check className="mr-2 h-4 w-4" />Confirmar
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleStatusChange(apt, "REALIZADO")}>
                                  Marcar como Realizado
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive" onClick={() => handleStatusChange(apt, "CANCELADO")}>
                                  Cancelar
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                          <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />{formatTime(apt.time)}
                            </span>
                            <span>{apt.room}</span>
                            <Badge className={cn("text-xs", statusConfig[apt.status as keyof typeof statusConfig]?.color)}>
                              {statusConfig[apt.status as keyof typeof statusConfig]?.label}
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

        {/* Weekly View */}
        <TabsContent value="week" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Mini Calendar */}
            <div className="lg:col-span-1 space-y-4">
              <MiniCalendar
                currentDate={currentWeek}
                onDateSelect={(date) => {
                  setCurrentWeek(date);
                  setSelectedDate(date);
                }}
                appointmentDates={appointments.map((a) => a.date)}
              />
              
              {/* Selected Day Summary */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    {format(selectedDate, "dd 'de' MMMM", { locale: ptBR })}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {selectedDayAppointments.length}
                  </div>
                  <p className="text-xs text-muted-foreground">agendamentos</p>
                </CardContent>
              </Card>
            </div>

            {/* Weekly Calendar */}
            <Card className="lg:col-span-3 shadow-card">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-serif">
                    Semana de {format(startOfWeek(currentWeek, { weekStartsOn: 0 }), "dd/MM")} a {format(endOfWeek(currentWeek, { weekStartsOn: 0 }), "dd/MM/yyyy")}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleToday}>Hoje</Button>
                    <Button variant="ghost" size="icon" onClick={handlePrevWeek}><ChevronLeft className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={handleNextWeek}><ChevronRight className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <TooltipProvider>
                  <div className="h-[600px]">
                    <WeeklyCalendar
                      appointments={appointments.map((apt) => ({
                        id: apt.id,
                        clientName: apt.clientName || "Cliente",
                        serviceName: apt.serviceName || "Serviço",
                        date: apt.date,
                        time: formatTime(apt.time),
                        status: apt.status,
                        room: apt.room,
                      }))}
                      currentDate={currentWeek}
                      onAppointmentClick={(apt) => {
                        const fullApt = appointments.find((a) => a.id === apt.id);
                        if (fullApt) {
                          toast({
                            title: apt.clientName,
                            description: `${apt.serviceName} às ${apt.time} - ${apt.room}`,
                          });
                        }
                      }}
                      onSlotClick={(date, time) => {
                        setFormData({
                          ...formData,
                          date: format(date, "yyyy-MM-dd"),
                          time: time,
                        });
                        setIsDialogOpen(true);
                      }}
                    />
                  </div>
                </TooltipProvider>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="list" className="mt-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="font-serif">Todos os Agendamentos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {appointments
                  .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
                  .map((apt) => (
                    <div key={apt.id} className="flex items-center justify-between p-4 rounded-lg border hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{apt.clientName}</p>
                          <p className="text-sm text-muted-foreground">{apt.serviceName}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{format(parseISO(apt.date), "dd/MM/yyyy")}</p>
                        <p className="text-sm text-muted-foreground">{formatTime(apt.time)} - {apt.room}</p>
                      </div>
                      <Badge className={cn(statusConfig[apt.status as keyof typeof statusConfig]?.color)}>
                        {statusConfig[apt.status as keyof typeof statusConfig]?.label}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleStatusChange(apt, "CONFIRMADO")}>Confirmar</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(apt, "REALIZADO")}>Realizado</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => handleStatusChange(apt, "CANCELADO")}>Cancelar</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                {appointments.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    Nenhum agendamento encontrado
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Agendamentos;
