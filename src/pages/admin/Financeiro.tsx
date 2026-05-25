import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Wallet, CreditCard, QrCode, TrendingUp, Clock } from "lucide-react";

const planejado = [
  {
    icon: Wallet,
    label: "Caixa do dia",
    desc: "Totais recebidos por forma de pagamento (PIX, dinheiro, cartão)",
  },
  {
    icon: CreditCard,
    label: "Gestão de cobranças",
    desc: "Cobranças via Abacate Pay com confirmação automática de pagamento",
  },
  {
    icon: QrCode,
    label: "Pagamento antecipado",
    desc: "Geração de cobrança PIX no momento do agendamento",
  },
  {
    icon: TrendingUp,
    label: "Faturamento mensal",
    desc: "Gráfico de receita por período, por serviço e por funcionário",
  },
];

const Financeiro = () => (
  <div className="space-y-6">
    <div className="flex items-start justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Financeiro</h1>
        <p className="text-sm text-muted-foreground mt-1">Gestão financeira e cobranças</p>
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
            <DollarSign className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="font-medium text-amber-900 dark:text-amber-300">
              Módulo financeiro em construção
            </p>
            <p className="text-sm text-amber-700 dark:text-amber-400/80 mt-1">
              O módulo financeiro está sendo desenvolvido com integração ao{" "}
              <strong>Abacate Pay</strong> para cobranças via PIX. Disponível no Plano Platinum+.
              Use a aba <strong>Relatórios</strong> para ver estimativas de faturamento com base
              nos agendamentos concluídos.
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

export default Financeiro;
