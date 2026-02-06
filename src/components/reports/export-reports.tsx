import { useState } from "react";
import { format as formatDate } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  Loader2,
  Check,
  Calendar,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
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
import { cn } from "@/lib/utils";

interface DateRange {
  from?: Date;
  to?: Date;
}

type ExportFormat = "pdf" | "excel" | "csv";
type ReportType = "clientes" | "agendamentos" | "servicos" | "financeiro" | "campanhas";

interface ExportColumn {
  id: string;
  label: string;
  default: boolean;
}

// Colunas disponíveis por tipo de relatório
const reportColumns: Record<ReportType, ExportColumn[]> = {
  clientes: [
    { id: "nome", label: "Nome", default: true },
    { id: "telefone", label: "Telefone", default: true },
    { id: "email", label: "E-mail", default: true },
    { id: "dataNascimento", label: "Data de Nascimento", default: false },
    { id: "tags", label: "Tags", default: false },
    { id: "ultimaVisita", label: "Última Visita", default: true },
    { id: "totalGasto", label: "Total Gasto", default: true },
    { id: "quantidadeServicos", label: "Qtd. Serviços", default: false },
  ],
  agendamentos: [
    { id: "data", label: "Data", default: true },
    { id: "horario", label: "Horário", default: true },
    { id: "cliente", label: "Cliente", default: true },
    { id: "telefone", label: "Telefone", default: false },
    { id: "servico", label: "Serviço", default: true },
    { id: "profissional", label: "Profissional", default: true },
    { id: "status", label: "Status", default: true },
    { id: "valor", label: "Valor", default: true },
    { id: "observacoes", label: "Observações", default: false },
  ],
  servicos: [
    { id: "nome", label: "Nome", default: true },
    { id: "categoria", label: "Categoria", default: true },
    { id: "preco", label: "Preço", default: true },
    { id: "duracao", label: "Duração", default: true },
    { id: "quantidadeRealizados", label: "Qtd. Realizados", default: true },
    { id: "faturamento", label: "Faturamento", default: true },
  ],
  financeiro: [
    { id: "data", label: "Data", default: true },
    { id: "tipo", label: "Tipo", default: true },
    { id: "descricao", label: "Descrição", default: true },
    { id: "cliente", label: "Cliente", default: false },
    { id: "categoria", label: "Categoria", default: true },
    { id: "valor", label: "Valor", default: true },
    { id: "formaPagamento", label: "Forma de Pagamento", default: true },
  ],
  campanhas: [
    { id: "nome", label: "Nome", default: true },
    { id: "dataEnvio", label: "Data de Envio", default: true },
    { id: "destinatarios", label: "Destinatários", default: true },
    { id: "enviados", label: "Enviados", default: true },
    { id: "entregues", label: "Entregues", default: true },
    { id: "lidos", label: "Lidos", default: true },
    { id: "taxaEntrega", label: "Taxa de Entrega", default: true },
    { id: "taxaLeitura", label: "Taxa de Leitura", default: true },
  ],
};

const reportLabels: Record<ReportType, string> = {
  clientes: "Clientes",
  agendamentos: "Agendamentos",
  servicos: "Serviços",
  financeiro: "Financeiro",
  campanhas: "Campanhas",
};

interface ExportDialogProps {
  reportType: ReportType;
  onExport: (config: ExportConfig) => Promise<void>;
  trigger?: React.ReactNode;
}

export interface ExportConfig {
  format: ExportFormat;
  columns: string[];
  dateRange?: DateRange;
  filters?: Record<string, any>;
}

export function ExportDialog({ reportType, onExport, trigger }: ExportDialogProps) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<ExportFormat>("excel");
  const [selectedColumns, setSelectedColumns] = useState<string[]>(
    reportColumns[reportType].filter((c) => c.default).map((c) => c.id)
  );
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [isExporting, setIsExporting] = useState(false);

  const columns = reportColumns[reportType];

  const handleColumnToggle = (columnId: string) => {
    setSelectedColumns((prev) =>
      prev.includes(columnId)
        ? prev.filter((id) => id !== columnId)
        : [...prev, columnId]
    );
  };

  const handleSelectAll = () => {
    if (selectedColumns.length === columns.length) {
      setSelectedColumns([]);
    } else {
      setSelectedColumns(columns.map((c) => c.id));
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await onExport({
        format,
        columns: selectedColumns,
        dateRange,
      });
      setOpen(false);
    } catch (error) {
      console.error("Erro ao exportar:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Exportar {reportLabels[reportType]}</DialogTitle>
          <DialogDescription>
            Configure as opções de exportação do relatório
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Formato */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Formato do Arquivo</Label>
            <RadioGroup
              value={format}
              onValueChange={(v) => setFormat(v as ExportFormat)}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="excel" id="excel" />
                <Label htmlFor="excel" className="flex items-center gap-2 cursor-pointer">
                  <FileSpreadsheet className="h-4 w-4 text-green-600" />
                  Excel (.xlsx)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="flex items-center gap-2 cursor-pointer">
                  <FileText className="h-4 w-4 text-blue-600" />
                  CSV
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="pdf" id="pdf" />
                <Label htmlFor="pdf" className="flex items-center gap-2 cursor-pointer">
                  <FileText className="h-4 w-4 text-red-600" />
                  PDF
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Período */}
          <div className="space-y-3">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Período
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Data Inicial</Label>
                <Input
                  type="date"
                  value={dateRange?.from ? formatDate(dateRange.from, "yyyy-MM-dd") : ""}
                  onChange={(e) =>
                    setDateRange({
                      ...dateRange,
                      from: e.target.value ? new Date(e.target.value) : undefined,
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Data Final</Label>
                <Input
                  type="date"
                  value={dateRange?.to ? formatDate(dateRange.to, "yyyy-MM-dd") : ""}
                  onChange={(e) =>
                    setDateRange({
                      ...dateRange,
                      to: e.target.value ? new Date(e.target.value) : undefined,
                    })
                  }
                />
              </div>
            </div>
          </div>

          {/* Colunas */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Colunas</Label>
              <Button variant="ghost" size="sm" onClick={handleSelectAll}>
                {selectedColumns.length === columns.length ? "Desmarcar Todas" : "Selecionar Todas"}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto p-1">
              {columns.map((column) => (
                <div key={column.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={column.id}
                    checked={selectedColumns.includes(column.id)}
                    onCheckedChange={() => handleColumnToggle(column.id)}
                  />
                  <Label htmlFor={column.id} className="text-sm cursor-pointer">
                    {column.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={handleExport} disabled={isExporting || selectedColumns.length === 0}>
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Exportando...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Botões de exportação rápida
interface QuickExportButtonsProps {
  onExportExcel: () => Promise<void>;
  onExportPdf: () => Promise<void>;
  onPrint?: () => void;
  size?: "sm" | "default";
}

export function QuickExportButtons({
  onExportExcel,
  onExportPdf,
  onPrint,
  size = "sm",
}: QuickExportButtonsProps) {
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPdf, setLoadingPdf] = useState(false);

  const handleExcel = async () => {
    setLoadingExcel(true);
    try {
      await onExportExcel();
    } finally {
      setLoadingExcel(false);
    }
  };

  const handlePdf = async () => {
    setLoadingPdf(true);
    try {
      await onExportPdf();
    } finally {
      setLoadingPdf(false);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size={size}
        onClick={handleExcel}
        disabled={loadingExcel}
      >
        {loadingExcel ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileSpreadsheet className="h-4 w-4" />
        )}
        <span className="ml-1.5 hidden sm:inline">Excel</span>
      </Button>
      <Button
        variant="outline"
        size={size}
        onClick={handlePdf}
        disabled={loadingPdf}
      >
        {loadingPdf ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileText className="h-4 w-4" />
        )}
        <span className="ml-1.5 hidden sm:inline">PDF</span>
      </Button>
      {onPrint && (
        <Button variant="outline" size={size} onClick={onPrint}>
          <Printer className="h-4 w-4" />
          <span className="ml-1.5 hidden sm:inline">Imprimir</span>
        </Button>
      )}
    </div>
  );
}

// Utilitários de exportação
export function generateCSV(data: Record<string, any>[], columns: { id: string; label: string }[]): string {
  const header = columns.map((c) => c.label).join(",");
  const rows = data.map((row) =>
    columns
      .map((c) => {
        const value = row[c.id];
        // Escape valores com vírgula
        if (typeof value === "string" && (value.includes(",") || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value ?? "";
      })
      .join(",")
  );
  return [header, ...rows].join("\n");
}

export function downloadFile(content: string | Blob, filename: string, mimeType?: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType || "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Hook para facilitar exportações
export function useExport<T extends Record<string, any>>(
  data: T[],
  filenamePrefix: string
) {
  const exportCSV = async (columns: { id: string; label: string }[]) => {
    const csv = generateCSV(data, columns);
    const filename = `${filenamePrefix}_${formatDate(new Date(), "yyyy-MM-dd")}.csv`;
    downloadFile(csv, filename, "text/csv");
  };

  const exportExcel = async (columns: { id: string; label: string }[]) => {
    // Usando a mesma lógica de CSV por enquanto
    // Para Excel real, usar biblioteca como xlsx
    const csv = generateCSV(data, columns);
    const filename = `${filenamePrefix}_${formatDate(new Date(), "yyyy-MM-dd")}.csv`;
    downloadFile(csv, filename, "text/csv");
  };

  return { exportCSV, exportExcel };
}
