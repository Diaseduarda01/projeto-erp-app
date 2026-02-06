import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { 
  CheckCircle, 
  Clock, 
  XCircle, 
  AlertCircle, 
  Loader2,
  Calendar,
  User,
  MessageSquare,
  Wifi,
  WifiOff,
} from "lucide-react";

const statusBadgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        // Status gerais
        success: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
        warning: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
        error: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
        info: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        neutral: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
        gold: "bg-primary/10 text-primary dark:bg-primary/20",
        
        // Status de agendamento
        pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
        confirmed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
        completed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
        
        // Status de conexão
        online: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
        offline: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
        
        // Status de campanha
        draft: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
        scheduled: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        sent: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
      },
      size: {
        sm: "text-xs px-2 py-0.5",
        md: "text-xs px-2.5 py-0.5",
        lg: "text-sm px-3 py-1",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "md",
    },
  }
);

interface StatusBadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof statusBadgeVariants> {
  showIcon?: boolean;
  loading?: boolean;
}

const variantIcons = {
  success: CheckCircle,
  warning: AlertCircle,
  error: XCircle,
  info: AlertCircle,
  neutral: null,
  gold: null,
  pending: Clock,
  confirmed: CheckCircle,
  completed: CheckCircle,
  cancelled: XCircle,
  online: Wifi,
  offline: WifiOff,
  draft: null,
  scheduled: Clock,
  sent: CheckCircle,
};

export function StatusBadge({
  className,
  variant,
  size,
  showIcon = true,
  loading = false,
  children,
  ...props
}: StatusBadgeProps) {
  const IconComponent = variant ? variantIcons[variant] : null;

  return (
    <div
      className={cn(statusBadgeVariants({ variant, size, className }))}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : (
        showIcon && IconComponent && <IconComponent className="h-3 w-3" />
      )}
      {children}
    </div>
  );
}

// Componentes específicos para facilitar uso
export function AppointmentStatus({ status }: { status: string }) {
  const statusMap: Record<string, { variant: VariantProps<typeof statusBadgeVariants>["variant"]; label: string }> = {
    PENDENTE: { variant: "pending", label: "Pendente" },
    CONFIRMADO: { variant: "confirmed", label: "Confirmado" },
    REALIZADO: { variant: "completed", label: "Realizado" },
    CANCELADO: { variant: "cancelled", label: "Cancelado" },
  };

  const config = statusMap[status] || { variant: "neutral", label: status };

  return <StatusBadge variant={config.variant}>{config.label}</StatusBadge>;
}

export function CampaignStatus({ status }: { status: string }) {
  const statusMap: Record<string, { variant: VariantProps<typeof statusBadgeVariants>["variant"]; label: string }> = {
    RASCUNHO: { variant: "draft", label: "Rascunho" },
    AGENDADA: { variant: "scheduled", label: "Agendada" },
    ENVIADA: { variant: "sent", label: "Enviada" },
  };

  const config = statusMap[status] || { variant: "neutral", label: status };

  return <StatusBadge variant={config.variant}>{config.label}</StatusBadge>;
}

export function ConnectionStatus({ connected }: { connected: boolean }) {
  return (
    <StatusBadge variant={connected ? "online" : "offline"}>
      {connected ? "Conectado" : "Desconectado"}
    </StatusBadge>
  );
}

export function ServiceStatus({ active }: { active: boolean }) {
  return (
    <StatusBadge variant={active ? "success" : "neutral"} showIcon={false}>
      {active ? "Ativo" : "Inativo"}
    </StatusBadge>
  );
}
