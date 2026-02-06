import { useMemo } from "react";
import { format, addDays, startOfWeek, isSameDay, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface Appointment {
  id: number;
  clientName: string;
  serviceName: string;
  date: string;
  time: string;
  status: string;
  room?: string;
  duration?: number;
}

interface WeeklyCalendarProps {
  appointments: Appointment[];
  currentDate: Date;
  onAppointmentClick?: (appointment: Appointment) => void;
  onSlotClick?: (date: Date, time: string) => void;
}

const statusColors: Record<string, { bg: string; border: string; text: string }> = {
  PENDENTE: { bg: "bg-yellow-100 dark:bg-yellow-900/30", border: "border-l-yellow-500", text: "text-yellow-700 dark:text-yellow-400" },
  CONFIRMADO: { bg: "bg-green-100 dark:bg-green-900/30", border: "border-l-green-500", text: "text-green-700 dark:text-green-400" },
  REALIZADO: { bg: "bg-blue-100 dark:bg-blue-900/30", border: "border-l-blue-500", text: "text-blue-700 dark:text-blue-400" },
  CANCELADO: { bg: "bg-red-100 dark:bg-red-900/30", border: "border-l-red-500", text: "text-red-700 dark:text-red-400" },
};

// Horários de funcionamento (8h às 20h)
const timeSlots = Array.from({ length: 24 }, (_, i) => {
  const hour = Math.floor(i / 2) + 8;
  const minutes = i % 2 === 0 ? "00" : "30";
  return `${hour.toString().padStart(2, "0")}:${minutes}`;
}).filter((_, i) => i < 24); // 8:00 às 19:30

export function WeeklyCalendar({
  appointments,
  currentDate,
  onAppointmentClick,
  onSlotClick,
}: WeeklyCalendarProps) {
  // Calcula os dias da semana
  const weekDays = useMemo(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 0 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [currentDate]);

  // Agrupa agendamentos por dia e hora
  const appointmentGrid = useMemo(() => {
    const grid: Record<string, Record<string, Appointment[]>> = {};
    
    weekDays.forEach((day) => {
      const dateKey = format(day, "yyyy-MM-dd");
      grid[dateKey] = {};
      timeSlots.forEach((time) => {
        grid[dateKey][time] = [];
      });
    });

    appointments.forEach((apt) => {
      if (grid[apt.date] && grid[apt.date][apt.time]) {
        grid[apt.date][apt.time].push(apt);
      }
    });

    return grid;
  }, [appointments, weekDays]);

  const today = new Date();

  return (
    <div className="flex flex-col h-full border rounded-lg overflow-hidden bg-card">
      {/* Header com dias da semana */}
      <div className="flex border-b bg-muted/50 sticky top-0 z-10">
        <div className="w-16 flex-shrink-0 border-r p-2 text-center text-xs font-medium text-muted-foreground">
          Hora
        </div>
        {weekDays.map((day) => {
          const isToday = isSameDay(day, today);
          return (
            <div
              key={day.toISOString()}
              className={cn(
                "flex-1 p-2 text-center border-r last:border-r-0",
                isToday && "bg-primary/5"
              )}
            >
              <div className="text-xs font-medium text-muted-foreground uppercase">
                {format(day, "EEE", { locale: ptBR })}
              </div>
              <div
                className={cn(
                  "text-lg font-semibold mt-0.5",
                  isToday
                    ? "w-8 h-8 mx-auto rounded-full bg-primary text-primary-foreground flex items-center justify-center"
                    : "text-foreground"
                )}
              >
                {format(day, "d")}
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid de horários */}
      <ScrollArea className="flex-1">
        <div className="flex">
          {/* Coluna de horários */}
          <div className="w-16 flex-shrink-0 border-r">
            {timeSlots.map((time) => (
              <div
                key={time}
                className="h-20 border-b flex items-start justify-center pt-1 text-xs text-muted-foreground"
              >
                {time}
              </div>
            ))}
          </div>

          {/* Colunas dos dias */}
          {weekDays.map((day) => {
            const dateKey = format(day, "yyyy-MM-dd");
            const isToday = isSameDay(day, today);

            return (
              <div
                key={day.toISOString()}
                className={cn("flex-1 border-r last:border-r-0", isToday && "bg-primary/5")}
              >
                {timeSlots.map((time) => {
                  const slotAppointments = appointmentGrid[dateKey]?.[time] || [];

                  return (
                    <div
                      key={time}
                      className={cn(
                        "h-20 border-b relative cursor-pointer hover:bg-muted/50 transition-colors",
                        slotAppointments.length === 0 && "hover:bg-muted/30"
                      )}
                      onClick={() => {
                        if (slotAppointments.length === 0 && onSlotClick) {
                          onSlotClick(day, time);
                        }
                      }}
                    >
                      {slotAppointments.map((apt) => {
                        const colors = statusColors[apt.status] || statusColors.PENDENTE;
                        return (
                          <Tooltip key={apt.id}>
                            <TooltipTrigger asChild>
                              <div
                                className={cn(
                                  "absolute inset-x-1 top-1 bottom-1 rounded-md border-l-4 p-1.5 cursor-pointer overflow-hidden",
                                  colors.bg,
                                  colors.border,
                                  "hover:shadow-md transition-shadow"
                                )}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAppointmentClick?.(apt);
                                }}
                              >
                                <div className="text-xs font-medium truncate flex items-center gap-1">
                                  <span className="truncate">{apt.clientName}</span>
                                </div>
                                <div className="text-[10px] text-muted-foreground truncate">
                                  {apt.serviceName}
                                </div>
                                <div className="text-[10px] text-muted-foreground/70 truncate flex items-center gap-1 mt-0.5">
                                  <span>🚪 {apt.room}</span>
                                  {apt.duration && <span>• {apt.duration}min</span>}
                                </div>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="right" className="max-w-xs p-3">
                              <div className="space-y-2">
                                <div>
                                  <p className="font-semibold text-sm">{apt.clientName}</p>
                                  <p className="text-xs text-muted-foreground">Cliente</p>
                                </div>
                                <div className="border-t pt-2 space-y-1">
                                  <div className="flex items-center gap-2 text-sm">
                                    <span className="text-muted-foreground">💆</span>
                                    <span>{apt.serviceName}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-sm">
                                    <span className="text-muted-foreground">🕐</span>
                                    <span>{apt.time}</span>
                                    {apt.duration && <span className="text-muted-foreground">({apt.duration}min)</span>}
                                  </div>
                                  <div className="flex items-center gap-2 text-sm">
                                    <span className="text-muted-foreground">🚪</span>
                                    <span>{apt.room}</span>
                                  </div>
                                </div>
                                <div className="border-t pt-2">
                                  <Badge
                                    variant="outline"
                                    className={cn("text-xs", colors.text, colors.bg)}
                                  >
                                    {apt.status}
                                  </Badge>
                                </div>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}

// Mini calendário para navegação rápida
interface MiniCalendarProps {
  currentDate: Date;
  onDateSelect: (date: Date) => void;
  appointmentDates?: string[];
}

export function MiniCalendar({ currentDate, onDateSelect, appointmentDates = [] }: MiniCalendarProps) {
  const monthStart = startOfWeek(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1), { weekStartsOn: 0 });
  const days = Array.from({ length: 42 }, (_, i) => addDays(monthStart, i));
  const today = new Date();

  const weekDayNames = ["D", "S", "T", "Q", "Q", "S", "S"];

  return (
    <div className="p-3 bg-card rounded-lg border">
      <div className="text-center font-medium mb-2">
        {format(currentDate, "MMMM yyyy", { locale: ptBR })}
      </div>
      
      {/* Dias da semana */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {weekDayNames.map((day, i) => (
          <div key={i} className="text-center text-xs text-muted-foreground font-medium">
            {day}
          </div>
        ))}
      </div>

      {/* Dias do mês */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, i) => {
          const isCurrentMonth = day.getMonth() === currentDate.getMonth();
          const isToday = isSameDay(day, today);
          const isSelected = isSameDay(day, currentDate);
          const hasAppointments = appointmentDates.includes(format(day, "yyyy-MM-dd"));

          return (
            <button
              key={i}
              onClick={() => onDateSelect(day)}
              className={cn(
                "w-7 h-7 text-xs rounded-full flex items-center justify-center relative transition-colors",
                !isCurrentMonth && "text-muted-foreground/50",
                isCurrentMonth && "hover:bg-muted",
                isToday && !isSelected && "bg-primary/10 text-primary font-medium",
                isSelected && "bg-primary text-primary-foreground font-medium"
              )}
            >
              {format(day, "d")}
              {hasAppointments && !isSelected && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
