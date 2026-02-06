import { 
  Send, 
  CheckCheck, 
  Check, 
  Clock, 
  XCircle, 
  Eye,
  MousePointer,
  Users,
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart3
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export interface CampaignMetrics {
  id: number;
  name: string;
  status: "RASCUNHO" | "AGENDADA" | "ENVIANDO" | "ENVIADA" | "CONCLUIDA";
  sentAt?: string;
  totalRecipients: number;
  sent: number;
  delivered: number;
  read: number;
  clicked?: number;
  failed: number;
  pending: number;
}

interface CampaignMetricsCardProps {
  metrics: CampaignMetrics;
  showChart?: boolean;
}

const statusColors = {
  RASCUNHO: { bg: "bg-gray-100", text: "text-gray-700", dark: "dark:bg-gray-800 dark:text-gray-400" },
  AGENDADA: { bg: "bg-yellow-100", text: "text-yellow-700", dark: "dark:bg-yellow-900/30 dark:text-yellow-400" },
  ENVIANDO: { bg: "bg-blue-100", text: "text-blue-700", dark: "dark:bg-blue-900/30 dark:text-blue-400" },
  ENVIADA: { bg: "bg-green-100", text: "text-green-700", dark: "dark:bg-green-900/30 dark:text-green-400" },
  CONCLUIDA: { bg: "bg-purple-100", text: "text-purple-700", dark: "dark:bg-purple-900/30 dark:text-purple-400" },
};

export function CampaignMetricsCard({ metrics, showChart = true }: CampaignMetricsCardProps) {
  const deliveryRate = metrics.sent > 0 ? (metrics.delivered / metrics.sent) * 100 : 0;
  const readRate = metrics.delivered > 0 ? (metrics.read / metrics.delivered) * 100 : 0;
  const clickRate = metrics.clicked && metrics.delivered > 0 ? (metrics.clicked / metrics.delivered) * 100 : 0;
  const failRate = metrics.sent > 0 ? (metrics.failed / metrics.sent) * 100 : 0;

  const status = statusColors[metrics.status];

  const pieData = [
    { name: "Entregues", value: metrics.delivered - metrics.read, color: "#3b82f6" },
    { name: "Lidas", value: metrics.read, color: "#22c55e" },
    { name: "Falhas", value: metrics.failed, color: "#ef4444" },
    { name: "Pendentes", value: metrics.pending, color: "#94a3b8" },
  ].filter((d) => d.value > 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base">{metrics.name}</CardTitle>
            <CardDescription className="text-xs">
              {metrics.sentAt ? `Enviada em ${metrics.sentAt}` : "Não enviada ainda"}
            </CardDescription>
          </div>
          <Badge className={cn(status.bg, status.text, status.dark)}>
            {metrics.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Estatísticas principais */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          <MetricItem
            icon={Send}
            label="Enviadas"
            value={metrics.sent}
            total={metrics.totalRecipients}
            color="text-blue-600"
          />
          <MetricItem
            icon={CheckCheck}
            label="Entregues"
            value={metrics.delivered}
            total={metrics.sent}
            color="text-green-600"
          />
          <MetricItem
            icon={Eye}
            label="Lidas"
            value={metrics.read}
            total={metrics.delivered}
            color="text-purple-600"
          />
          <MetricItem
            icon={XCircle}
            label="Falhas"
            value={metrics.failed}
            total={metrics.sent}
            color="text-red-600"
            negative
          />
        </div>

        {/* Barras de progresso */}
        <div className="space-y-3 mb-4">
          <ProgressBar label="Taxa de Entrega" value={deliveryRate} color="bg-green-500" />
          <ProgressBar label="Taxa de Leitura" value={readRate} color="bg-purple-500" />
          {metrics.clicked !== undefined && (
            <ProgressBar label="Taxa de Clique" value={clickRate} color="bg-blue-500" />
          )}
        </div>

        {/* Gráfico de pizza */}
        {showChart && pieData.length > 0 && (
          <div className="h-[150px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => [value, name]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface MetricItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  total: number;
  color: string;
  negative?: boolean;
}

function MetricItem({ icon: Icon, label, value, total, color, negative }: MetricItemProps) {
  const percentage = total > 0 ? (value / total) * 100 : 0;

  return (
    <div className="text-center">
      <Icon className={cn("h-4 w-4 mx-auto mb-1", color)} />
      <p className="text-lg font-semibold">{value.toLocaleString()}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className={cn("text-[10px]", negative && percentage > 5 ? "text-red-500" : "text-muted-foreground")}>
        {percentage.toFixed(1)}%
      </p>
    </div>
  );
}

interface ProgressBarProps {
  label: string;
  value: number;
  color: string;
}

function ProgressBar({ label, value, color }: ProgressBarProps) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value.toFixed(1)}%</span>
      </div>
      <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
        <div className={cn("h-full transition-all", color)} style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
    </div>
  );
}

// Dashboard de métricas de campanhas
interface CampaignDashboardProps {
  campaigns: CampaignMetrics[];
}

export function CampaignDashboard({ campaigns }: CampaignDashboardProps) {
  // Calcula totais
  const totals = campaigns.reduce(
    (acc, campaign) => ({
      recipients: acc.recipients + campaign.totalRecipients,
      sent: acc.sent + campaign.sent,
      delivered: acc.delivered + campaign.delivered,
      read: acc.read + campaign.read,
      failed: acc.failed + campaign.failed,
    }),
    { recipients: 0, sent: 0, delivered: 0, read: 0, failed: 0 }
  );

  const avgDeliveryRate = totals.sent > 0 ? (totals.delivered / totals.sent) * 100 : 0;
  const avgReadRate = totals.delivered > 0 ? (totals.read / totals.delivered) * 100 : 0;

  // Dados para gráfico de evolução
  const chartData = campaigns
    .filter((c) => c.status === "ENVIADA" || c.status === "CONCLUIDA")
    .slice(-7)
    .map((c) => ({
      name: c.name.substring(0, 10),
      entrega: c.delivered > 0 ? (c.delivered / c.sent) * 100 : 0,
      leitura: c.delivered > 0 ? (c.read / c.delivered) * 100 : 0,
    }));

  return (
    <div className="space-y-4">
      {/* Cards de resumo */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Enviadas"
          value={totals.sent}
          icon={Send}
          trend={campaigns.length > 1 ? "up" : undefined}
        />
        <SummaryCard
          title="Entregues"
          value={totals.delivered}
          subtitle={`${avgDeliveryRate.toFixed(1)}% taxa`}
          icon={CheckCheck}
          color="text-green-600"
        />
        <SummaryCard
          title="Lidas"
          value={totals.read}
          subtitle={`${avgReadRate.toFixed(1)}% taxa`}
          icon={Eye}
          color="text-purple-600"
        />
        <SummaryCard
          title="Falhas"
          value={totals.failed}
          icon={XCircle}
          color="text-red-600"
        />
      </div>

      {/* Gráfico de evolução */}
      {chartData.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Evolução das Taxas</CardTitle>
            <CardDescription className="text-xs">
              Últimas {chartData.length} campanhas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 100]}
                  />
                  <Tooltip
                    formatter={(value: number) => `${value.toFixed(1)}%`}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="entrega" name="Entrega" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="leitura" name="Leitura" fill="#a855f7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface SummaryCardProps {
  title: string;
  value: number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  color?: string;
  trend?: "up" | "down" | "neutral";
}

function SummaryCard({ title, value, subtitle, icon: Icon, color, trend }: SummaryCardProps) {
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;

  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex items-center justify-between">
          <Icon className={cn("h-5 w-5", color || "text-muted-foreground")} />
          {trend && (
            <TrendIcon
              className={cn(
                "h-4 w-4",
                trend === "up" && "text-green-500",
                trend === "down" && "text-red-500"
              )}
            />
          )}
        </div>
        <p className="text-2xl font-bold mt-2">{value.toLocaleString()}</p>
        <p className="text-xs text-muted-foreground">{title}</p>
        {subtitle && <p className="text-[10px] text-muted-foreground">{subtitle}</p>}
      </CardContent>
    </Card>
  );
}

// Indicador de status de mensagem individual
interface MessageStatusIndicatorProps {
  status: "pending" | "sent" | "delivered" | "read" | "failed";
  showLabel?: boolean;
  size?: "sm" | "md";
}

const messageStatusConfig = {
  pending: { icon: Clock, label: "Pendente", color: "text-gray-400" },
  sent: { icon: Check, label: "Enviada", color: "text-gray-500" },
  delivered: { icon: CheckCheck, label: "Entregue", color: "text-gray-500" },
  read: { icon: CheckCheck, label: "Lida", color: "text-blue-500" },
  failed: { icon: XCircle, label: "Falha", color: "text-red-500" },
};

export function MessageStatusIndicator({ status, showLabel, size = "sm" }: MessageStatusIndicatorProps) {
  const config = messageStatusConfig[status];
  const Icon = config.icon;
  const iconSize = size === "sm" ? "h-3 w-3" : "h-4 w-4";

  return (
    <div className="flex items-center gap-1">
      <Icon className={cn(iconSize, config.color)} />
      {showLabel && <span className={cn("text-xs", config.color)}>{config.label}</span>}
    </div>
  );
}
