import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, ShoppingCart, AlertTriangle, BarChart3, Clock } from "lucide-react";

const planejado = [
  {
    icon: Package,
    label: "Cadastro de produtos",
    desc: "Nome, código, categoria, fornecedor, preço de custo e venda",
  },
  {
    icon: ShoppingCart,
    label: "Movimentações",
    desc: "Entradas e saídas com histórico completo e motivo",
  },
  {
    icon: AlertTriangle,
    label: "Alerta de estoque mínimo",
    desc: "Notificação automática quando produto atinge nível crítico",
  },
  {
    icon: BarChart3,
    label: "Inventário",
    desc: "Relatório de posição de estoque por período e por categoria",
  },
];

const Estoque = () => (
  <div className="space-y-6">
    <div className="flex items-start justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Estoque</h1>
        <p className="text-sm text-muted-foreground mt-1">Controle de produtos e insumos</p>
      </div>
      <Badge
        variant="outline"
        className="text-amber-600 border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-400"
      >
        <Clock className="h-3 w-3 mr-1" />
        Em desenvolvimento
      </Badge>
    </div>

    <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-800/50">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
            <Package className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="font-medium text-amber-900 dark:text-amber-300">
              Módulo de estoque em construção
            </p>
            <p className="text-sm text-amber-700 dark:text-amber-400/80 mt-1">
              O controle de estoque de produtos e insumos está planejado para uma próxima versão.
              Permitirá rastrear produtos consumidos nos atendimentos, controlar movimentações e
              gerar alertas de reposição automáticos.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {planejado.map((item) => (
        <Card key={item.label} className="opacity-60">
          <CardContent className="p-5 flex items-start gap-4">
            <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
              <item.icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium">{item.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);

export default Estoque;
