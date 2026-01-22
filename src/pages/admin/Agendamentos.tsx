import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Calendar, Plus, ChevronLeft, ChevronRight, Clock, MoreHorizontal, Pencil, Trash2, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

const rooms = ["Sala 1", "Sala 2"];
const services = [
  "Limpeza de Pele",
  "Detox Facial",
  "Massagem Relaxante",
  "Massagem Modeladora",
  "Drenagem Linfática",
];

interface Appointment {
  id: number;
  date: Date;
  time: string;
  client: string;
  service: string;
  room: string;
  status: "confirmado" | "pendente" | "cancelado";
}

// Mock appointments com datas variadas para demonstração
const generateMockAppointments = (): Appointment[] => {
  const today = new Date();
  const appointments: Appointment[] = [
    { id: 1, date: new Date(today), time: "09:00", client: "Maria Silva", service: "Limpeza de Pele", room: "Sala 1", status: "confirmado" },
    { id: 2, date: new Date(today), time: "10:30", client: "Ana Costa", service: "Detox Facial", room: "Sala 2", status: "pendente" },
    { id: 3, date: new Date(today), time: "11:00", client: "Juliana Santos", service: "Massagem Relaxante", room: "Sala 1", status: "confirmado" },
    { id: 4, date: new Date(today), time: "14:00", client: "Carla Oliveira", service: "Limpeza de Pele", room: "Sala 2", status: "confirmado" },
    { id: 5, date: new Date(today), time: "15:30", client: "Patricia Lima", service: "Massagem Modeladora", room: "Sala 1", status: "pendente" },
  ];

  // Adicionar agendamentos para outros dias da semana e mês
  for (let i = 1; i <= 30; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    
    if (i % 2 === 0) {
      appointments.push({
        id: 100 + i,
        date: new Date(date),
        time: "10:00",
        client: `Cliente ${i}`,
        service: services[i % services.length],
        room: rooms[i % rooms.length],
        status: i % 3 === 0 ? "pendente" : "confirmado",
      });
    }
    if (i % 3 === 0) {
      appointments.push({
        id: 200 + i,
        date: new Date(date),
        time: "14:30",
        client: `Cliente ${i + 50}`,
        service: services[(i + 1) % services.length],
        room: rooms[(i + 1) % rooms.length],
        status: "confirmado",
      });
    }
  }

  // Adicionar agendamentos para dias anteriores também
  for (let i = 1; i <= 10; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    
    appointments.push({
      id: 300 + i,
      date: new Date(date),
      time: "11:00",
      client: `Cliente Passado ${i}`,
      service: services[i % services.length],
      room: rooms[i % rooms.length],
      status: "confirmado",
    });
  }

  return appointments;
};

const timeSlots = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00"
];

const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const weekDaysFull = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

const Agendamentos = () => {
  const [appointments, setAppointments] = useState<Appointment[]>(generateMockAppointments());
  const [view, setView] = useState<"day" | "week" | "month">("day");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [appointmentToDelete, setAppointmentToDelete] = useState<Appointment | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    client: "",
    service: "",
    date: "",
    time: "",
    room: "",
  });

  // Funções auxiliares para datas
  const isSameDay = (date1: Date, date2: Date) => {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    );
  };

  const getWeekDates = (date: Date) => {
    const start = new Date(date);
    const day = start.getDay();
    start.setDate(start.getDate() - day);
    
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const getMonthDates = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const dates = [];
    const current = new Date(startDate);
    
    while (current <= lastDay || dates.length % 7 !== 0) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return dates;
  };

  const getAppointmentsForDate = (date: Date) => {
    return appointments.filter((apt) => isSameDay(apt.date, date));
  };

  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);
  const monthDates = useMemo(() => getMonthDates(selectedDate), [selectedDate]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatWeekRange = (dates: Date[]) => {
    const start = dates[0];
    const end = dates[6];
    const startStr = start.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
    const endStr = end.toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });
    return `${startStr} - ${endStr}`;
  };

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  };

  const navigateDate = (direction: number) => {
    const newDate = new Date(selectedDate);
    if (view === "day") {
      newDate.setDate(newDate.getDate() + direction);
    } else if (view === "week") {
      newDate.setDate(newDate.getDate() + direction * 7);
    } else {
      newDate.setMonth(newDate.getMonth() + direction);
    }
    setSelectedDate(newDate);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmado":
        return "bg-green-100 text-green-700 border-green-200";
      case "pendente":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "cancelado":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return isSameDay(date, today);
  };

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === selectedDate.getMonth();
  };

  // CRUD handlers
  const handleOpenDialog = (appointment?: Appointment) => {
    if (appointment) {
      setEditingAppointment(appointment);
      const dateStr = appointment.date.toISOString().split('T')[0];
      setFormData({
        client: appointment.client,
        service: appointment.service,
        date: dateStr,
        time: appointment.time,
        room: appointment.room,
      });
    } else {
      setEditingAppointment(null);
      const dateStr = selectedDate.toISOString().split('T')[0];
      setFormData({
        client: "",
        service: "",
        date: dateStr,
        time: "",
        room: "",
      });
    }
    setIsDialogOpen(true);
  };

  const handleSaveAppointment = () => {
    const appointmentDate = new Date(formData.date + 'T12:00:00');
    
    if (editingAppointment) {
      setAppointments(
        appointments.map((apt) =>
          apt.id === editingAppointment.id
            ? {
                ...apt,
                client: formData.client,
                service: formData.service,
                date: appointmentDate,
                time: formData.time,
                room: formData.room,
              }
            : apt
        )
      );
    } else {
      const newAppointment: Appointment = {
        id: Math.max(...appointments.map((a) => a.id), 0) + 1,
        client: formData.client,
        service: formData.service,
        date: appointmentDate,
        time: formData.time,
        room: formData.room,
        status: "pendente",
      };
      setAppointments([...appointments, newAppointment]);
    }
    setIsDialogOpen(false);
  };

  const handleDeleteAppointment = () => {
    if (appointmentToDelete) {
      setAppointments(appointments.filter((apt) => apt.id !== appointmentToDelete.id));
      setIsDeleteDialogOpen(false);
      setAppointmentToDelete(null);
    }
  };

  const handleUpdateStatus = (appointmentId: number, status: "confirmado" | "pendente" | "cancelado") => {
    setAppointments(
      appointments.map((apt) =>
        apt.id === appointmentId ? { ...apt, status } : apt
      )
    );
  };

  // Renderização da visualização por dia
  const renderDayView = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {rooms.map((room) => (
        <Card key={room} className="shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-serif flex items-center gap-2">
              <div className="w-3 h-3 bg-primary rounded-full" />
              {room}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getAppointmentsForDate(selectedDate)
                .filter((apt) => apt.room === room)
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-[60px]">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{apt.time}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{apt.client}</p>
                      <p className="text-xs text-muted-foreground">{apt.service}</p>
                    </div>
                    <span
                      className={cn(
                        "text-xs px-2 py-1 rounded-full border capitalize",
                        getStatusColor(apt.status)
                      )}
                    >
                      {apt.status}
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleOpenDialog(apt)}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        {apt.status !== "confirmado" && (
                          <DropdownMenuItem onClick={() => handleUpdateStatus(apt.id, "confirmado")}>
                            <Check className="mr-2 h-4 w-4 text-green-600" />
                            Confirmar
                          </DropdownMenuItem>
                        )}
                        {apt.status !== "cancelado" && (
                          <DropdownMenuItem onClick={() => handleUpdateStatus(apt.id, "cancelado")}>
                            <X className="mr-2 h-4 w-4 text-red-600" />
                            Cancelar
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => {
                            setAppointmentToDelete(apt);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              {getAppointmentsForDate(selectedDate).filter((apt) => apt.room === room).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Nenhum agendamento para esta sala
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  // Renderização da visualização por semana
  const renderWeekView = () => (
    <Card className="shadow-card overflow-hidden">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            {/* Header com dias da semana */}
            <div className="grid grid-cols-8 border-b">
              <div className="p-3 border-r bg-muted/50">
                <span className="text-sm font-medium text-muted-foreground">Horário</span>
              </div>
              {weekDates.map((date, index) => (
                <div
                  key={index}
                  className={cn(
                    "p-3 text-center border-r last:border-r-0",
                    isToday(date) && "bg-primary/10"
                  )}
                >
                  <p className="text-xs text-muted-foreground">{weekDays[index]}</p>
                  <p
                    className={cn(
                      "text-lg font-semibold",
                      isToday(date) && "text-primary"
                    )}
                  >
                    {date.getDate()}
                  </p>
                </div>
              ))}
            </div>

            {/* Time slots */}
            <ScrollArea className="h-[500px]">
              {timeSlots.map((time) => (
                <div key={time} className="grid grid-cols-8 border-b last:border-b-0">
                  <div className="p-2 border-r bg-muted/30 flex items-center justify-center">
                    <span className="text-xs font-medium text-muted-foreground">{time}</span>
                  </div>
                  {weekDates.map((date, dayIndex) => {
                    const dayAppointments = getAppointmentsForDate(date).filter(
                      (apt) => apt.time === time
                    );
                    return (
                      <div
                        key={dayIndex}
                        className={cn(
                          "p-1 border-r last:border-r-0 min-h-[60px]",
                          isToday(date) && "bg-primary/5"
                        )}
                      >
                        {dayAppointments.map((apt) => (
                          <div
                            key={apt.id}
                            className={cn(
                              "p-1.5 rounded text-xs mb-1 cursor-pointer hover:opacity-80 transition-opacity",
                              apt.status === "confirmado"
                                ? "bg-green-100 border-l-2 border-green-500"
                                : apt.status === "pendente"
                                ? "bg-yellow-100 border-l-2 border-yellow-500"
                                : "bg-red-100 border-l-2 border-red-500"
                            )}
                          >
                            <p className="font-medium truncate">{apt.client}</p>
                            <p className="text-muted-foreground truncate">{apt.service}</p>
                            <p className="text-muted-foreground">{apt.room}</p>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </ScrollArea>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  // Renderização da visualização por mês
  const renderMonthView = () => (
    <Card className="shadow-card">
      <CardContent className="p-4">
        {/* Header com dias da semana */}
        <div className="grid grid-cols-7 mb-2">
          {weekDaysFull.map((day) => (
            <div key={day} className="p-2 text-center">
              <span className="text-sm font-medium text-muted-foreground">{day}</span>
            </div>
          ))}
        </div>

        {/* Grid de dias */}
        <div className="grid grid-cols-7 gap-1">
          {monthDates.map((date, index) => {
            const dayAppointments = getAppointmentsForDate(date);
            const hasAppointments = dayAppointments.length > 0;

            return (
              <div
                key={index}
                onClick={() => {
                  setSelectedDate(date);
                  setView("day");
                }}
                className={cn(
                  "min-h-[100px] p-2 rounded-lg border cursor-pointer transition-all hover:border-primary/50",
                  !isCurrentMonth(date) && "opacity-40",
                  isToday(date) && "border-primary bg-primary/5",
                  isSameDay(date, selectedDate) && "ring-2 ring-primary/30"
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={cn(
                      "text-sm font-medium",
                      isToday(date) && "text-primary"
                    )}
                  >
                    {date.getDate()}
                  </span>
                  {hasAppointments && (
                    <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">
                      {dayAppointments.length}
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  {dayAppointments.slice(0, 3).map((apt) => (
                    <div
                      key={apt.id}
                      className={cn(
                        "text-xs p-1 rounded truncate",
                        apt.status === "confirmado"
                          ? "bg-green-100 text-green-700"
                          : apt.status === "pendente"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      )}
                    >
                      {apt.time} - {apt.client}
                    </div>
                  ))}
                  {dayAppointments.length > 3 && (
                    <p className="text-xs text-muted-foreground text-center">
                      +{dayAppointments.length - 3} mais
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-medium text-foreground">Agendamentos</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie a agenda das salas de atendimento
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="gold" onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Agendamento
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif">
                {editingAppointment ? "Editar Agendamento" : "Novo Agendamento"}
              </DialogTitle>
              <DialogDescription>
                {editingAppointment
                  ? "Atualize as informações do agendamento"
                  : "Preencha os dados para criar um novo agendamento"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Cliente</Label>
                <Input
                  placeholder="Nome do cliente"
                  value={formData.client}
                  onChange={(e) =>
                    setFormData({ ...formData, client: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Serviço</Label>
                <Select
                  value={formData.service}
                  onValueChange={(value) =>
                    setFormData({ ...formData, service: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o serviço" />
                  </SelectTrigger>
                  <SelectContent>
                    {services.map((service) => (
                      <SelectItem key={service} value={service}>
                        {service}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Data</Label>
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Horário</Label>
                  <Select
                    value={formData.time}
                    onValueChange={(value) =>
                      setFormData({ ...formData, time: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Horário" />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots.map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Sala</Label>
                <Select
                  value={formData.room}
                  onValueChange={(value) =>
                    setFormData({ ...formData, room: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a sala" />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map((room) => (
                      <SelectItem key={room} value={room}>
                        {room}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button variant="gold" onClick={handleSaveAppointment}>
                {editingAppointment ? "Salvar Alterações" : "Criar Agendamento"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Calendar Controls */}
      <Card className="shadow-card">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Date Navigation */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigateDate(-1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-lg min-w-[280px] justify-center">
                <Calendar className="h-4 w-4 text-primary" />
                <span className="font-medium capitalize">
                  {view === "day" && formatDate(selectedDate)}
                  {view === "week" && formatWeekRange(weekDates)}
                  {view === "month" && formatMonthYear(selectedDate)}
                </span>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigateDate(1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedDate(new Date())}
                className="ml-2"
              >
                Hoje
              </Button>
            </div>

            {/* View Toggle */}
            <div className="flex items-center gap-2">
              {(["day", "week", "month"] as const).map((v) => (
                <Button
                  key={v}
                  variant={view === v ? "gold" : "outline"}
                  size="sm"
                  onClick={() => setView(v)}
                >
                  {v === "day" ? "Dia" : v === "week" ? "Semana" : "Mês"}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Views */}
      {view === "day" && renderDayView()}
      {view === "week" && renderWeekView()}
      {view === "month" && renderMonthView()}

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir o agendamento de "{appointmentToDelete?.client}" 
              às {appointmentToDelete?.time}? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDeleteAppointment}>
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Agendamentos;
