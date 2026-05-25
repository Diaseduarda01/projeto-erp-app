import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, TrendingUp, DollarSign, Users, BarChart3, Award, Calendar } from "lucide-react";
import { format } from "date-fns";
import { useAgendamentos } from "@/hooks/useApi";

const Relatorios = () => {
  const primeiroDia = format(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    "yyyy-MM-dd"
  );
  const hoje = format(new Date(), "yyyy-MM-dd");

  const [inicio, setInicio] = useState(primeiroDia);
  const [fim, setFim] = useState(hoje);

  const { agendamentos, loading } = useAgendamentos();

  const filtrados = useMemo(
    () => agendamentos.filter((a) => a.data >= inicio && a.data <= fim),
    [agendamentos, inicio, fim]
  );

  const stats = useMemo(() => {
    const concluidos = filtrados.filter((a) => a.status === "CONCLUIDO");
    const faturamento = concluidos.reduce(
      (sum, a) =>
        sum +
        (a.pedido?.servicos?.reduce((s, sv) => s + Number(sv.servico.preco ?? 0), 0) ?? 0),
      0
    );
    return {
      total: filtrados.length,
      concluidos: concluidos.length,
      agendados: filtrados.filter((a) => a.status === "AGENDADO").length,
      cancelados: filtrados.filter((a) => a.status === "CANCELADO").length,
      faturamento,
    };
  }, [filtrados]);

  const porServico = useMemo(() => {
    const map = new Map<string, { nome: string; total: number; receita: number }>();
    filtrados
      .filter((a) => a.status === "CONCLUIDO")
      .forEach((a) => {
        a.pedido?.servicos?.forEach((sv) => {
          const entry = map.get(sv.servico.id) ?? { nome: sv.servico.nome, total: 0, receita: 0 };
          entry.total++;
          entry.receita += Number(sv.servico.preco ?? 0);
          map.set(sv.servico.id, entry);
        });
      });
    return Array.from(map.values()).sort((a, b) => b.receita - a.receita);
  }, [filtrados]);

  const porFuncionario = useMemo(() => {
    const map = new Map<
      string,
      { nome: string; total: number; concluidos: number; faturamento: number }
    >();
    filtrados.forEach((a) => {
      const id = a.funcionarioId;
      const nome = a.funcionario?.nome ?? "—";
      const entry = map.get(id) ?? { nome, total: 0, concluidos: 0, faturamento: 0 };
      entry.total++;
      if (a.status === "CONCLUIDO") {
        entry.concluidos++;
        entry.faturamento +=
          a.pedido?.servicos?.reduce((s, sv) => s + Number(sv.servico.preco ?? 0), 0) ?? 0;
      }
      map.set(id, entry);
    });
    return Array.from(map.values()).sort((a, b) => b.faturamento - a.faturamento);
  }, [filtrados]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Relatórios</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Análise de faturamento e desempenho da equipe
        </p>
      </div>

      {/* Filtro de período */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex items-center gap-2 text-muted-foreground mr-auto">
              <Calendar className="h-4 w-4" />
              <span className="text-sm font-medium">Período</span>
            </div>
            <div className="space-y-1.5 flex-1">
              <Label className="text-xs">Data inicial</Label>
              <Input
                type="date"
                value={inicio}
                onChange={(e) => setInicio(e.target.value)}
                className="h-9"
              />
            </div>
            <div className="space-y-1.5 flex-1">
              <Label className="text-xs">Data final</Label>
              <Input
                type="date"
                value={fim}
                onChange={(e) => setFim(e.target.value)}
                className="h-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cards de resumo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-green-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <DollarSign className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Faturamento</p>
              <p className="text-lg font-semibold">R$ {stats.faturamento.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-lg font-semibold">{stats.total}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <TrendingUp className="h-4 w-4 text-blue-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Concluídos</p>
              <p className="text-lg font-semibold">{stats.concluidos}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-red-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <Users className="h-4 w-4 text-red-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Cancelados</p>
              <p className="text-lg font-semibold">{stats.cancelados}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs por serviço e por funcionário */}
      <Tabs defaultValue="faturamento">
        <TabsList>
          <TabsTrigger value="faturamento" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Por Serviço
          </TabsTrigger>
          <TabsTrigger value="comissoes" className="gap-2">
            <Award className="h-4 w-4" />
            Por Funcionário
          </TabsTrigger>
        </TabsList>

        <TabsContent value="faturamento" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                Serviços mais realizados
              </CardTitle>
              <CardDescription>
                Baseado nos agendamentos concluídos no período
              </CardDescription>
            </CardHeader>
            <CardContent>
              {porServico.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-10">
                  Nenhum atendimento concluído no período
                </p>
              ) : (
                <div className="space-y-2">
                  {porServico.map((sv, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 bg-muted/40 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-semibold text-primary flex-shrink-0">
                          {i + 1}
                        </span>
                        <div>
                          <p className="text-sm font-medium">{sv.nome}</p>
                          <p className="text-xs text-muted-foreground">
                            {sv.total} atendimento(s)
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-green-600">
                        R$ {sv.receita.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comissoes" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Award className="h-4 w-4 text-primary" />
                Desempenho por Funcionário
              </CardTitle>
              <CardDescription>
                Agendamentos concluídos e faturamento gerado por profissional
              </CardDescription>
            </CardHeader>
            <CardContent>
              {porFuncionario.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-10">
                  Nenhum dado no período
                </p>
              ) : (
                <div className="space-y-2">
                  {porFuncionario.map((f, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 bg-muted/40 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-semibold text-primary">
                            {f.nome[0]?.toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium">{f.nome}</p>
                          <p className="text-xs text-muted-foreground">
                            {f.concluidos} concluído(s) · {f.total} total
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-green-600">
                        R$ {f.faturamento.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Relatorios;
