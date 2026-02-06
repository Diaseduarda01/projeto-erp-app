import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalendarIcon, ChevronDown } from "lucide-react";
import { format, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";

export type PeriodOption = "today" | "yesterday" | "7days" | "30days" | "thisWeek" | "thisMonth" | "lastMonth" | "custom";

interface PeriodFilterProps {
  value: PeriodOption;
  onChange: (value: PeriodOption, dateRange: { from: Date; to: Date }) => void;
  className?: string;
}

const periodLabels: Record<PeriodOption, string> = {
  today: "Hoje",
  yesterday: "Ontem",
  "7days": "Últimos 7 dias",
  "30days": "Últimos 30 dias",
  thisWeek: "Esta semana",
  thisMonth: "Este mês",
  lastMonth: "Mês passado",
  custom: "Personalizado",
};

function getDateRange(period: PeriodOption): { from: Date; to: Date } {
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  switch (period) {
    case "today":
      return { from: startOfToday, to: today };
    case "yesterday":
      const yesterday = subDays(startOfToday, 1);
      const endYesterday = new Date(yesterday);
      endYesterday.setHours(23, 59, 59, 999);
      return { from: yesterday, to: endYesterday };
    case "7days":
      return { from: subDays(startOfToday, 6), to: today };
    case "30days":
      return { from: subDays(startOfToday, 29), to: today };
    case "thisWeek":
      return { from: startOfWeek(today, { weekStartsOn: 0 }), to: today };
    case "thisMonth":
      return { from: startOfMonth(today), to: today };
    case "lastMonth":
      const lastMonth = subMonths(today, 1);
      return { from: startOfMonth(lastMonth), to: endOfMonth(lastMonth) };
    default:
      return { from: startOfToday, to: today };
  }
}

export function PeriodFilter({ value, onChange, className }: PeriodFilterProps) {
  return (
    <Select
      value={value}
      onValueChange={(newValue: PeriodOption) => {
        onChange(newValue, getDateRange(newValue));
      }}
    >
      <SelectTrigger className={cn("w-[180px]", className)}>
        <CalendarIcon className="mr-2 h-4 w-4" />
        <SelectValue placeholder="Selecione o período" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="today">Hoje</SelectItem>
        <SelectItem value="yesterday">Ontem</SelectItem>
        <SelectItem value="7days">Últimos 7 dias</SelectItem>
        <SelectItem value="30days">Últimos 30 dias</SelectItem>
        <SelectItem value="thisWeek">Esta semana</SelectItem>
        <SelectItem value="thisMonth">Este mês</SelectItem>
        <SelectItem value="lastMonth">Mês passado</SelectItem>
      </SelectContent>
    </Select>
  );
}

interface DateRangePickerProps {
  value: DateRange | undefined;
  onChange: (range: DateRange | undefined) => void;
  className?: string;
}

export function DateRangePicker({ value, onChange, className }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const formatDateRange = () => {
    if (!value?.from) return "Selecione um período";
    if (!value.to) return format(value.from, "dd/MM/yyyy", { locale: ptBR });
    return `${format(value.from, "dd/MM", { locale: ptBR })} - ${format(value.to, "dd/MM/yyyy", { locale: ptBR })}`;
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "justify-start text-left font-normal",
            !value && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {formatDateRange()}
          <ChevronDown className="ml-auto h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          initialFocus
          mode="range"
          defaultMonth={value?.from}
          selected={value}
          onSelect={(range) => {
            onChange(range);
            if (range?.from && range?.to) {
              setIsOpen(false);
            }
          }}
          numberOfMonths={2}
          locale={ptBR}
        />
      </PopoverContent>
    </Popover>
  );
}

interface CombinedPeriodFilterProps {
  onPeriodChange: (period: PeriodOption, dateRange: { from: Date; to: Date }) => void;
  className?: string;
}

export function CombinedPeriodFilter({ onPeriodChange, className }: CombinedPeriodFilterProps) {
  const [period, setPeriod] = useState<PeriodOption>("7days");
  const [customRange, setCustomRange] = useState<DateRange | undefined>();
  const [showCustom, setShowCustom] = useState(false);

  const handlePeriodChange = (newPeriod: PeriodOption, dateRange: { from: Date; to: Date }) => {
    setPeriod(newPeriod);
    setShowCustom(false);
    onPeriodChange(newPeriod, dateRange);
  };

  const handleCustomChange = (range: DateRange | undefined) => {
    setCustomRange(range);
    if (range?.from && range?.to) {
      setPeriod("custom");
      onPeriodChange("custom", { from: range.from, to: range.to });
    }
  };

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      <PeriodFilter value={period} onChange={handlePeriodChange} />
      
      <Button
        variant={showCustom ? "secondary" : "outline"}
        size="sm"
        onClick={() => setShowCustom(!showCustom)}
        className="gap-2"
      >
        <CalendarIcon className="h-4 w-4" />
        Personalizado
      </Button>

      {showCustom && (
        <DateRangePicker
          value={customRange}
          onChange={handleCustomChange}
          className="min-w-[260px]"
        />
      )}
    </div>
  );
}

export { getDateRange };
