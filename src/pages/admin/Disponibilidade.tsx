import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Loader2, Clock, UserCheck, CalendarDays, Info } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useFuncionarios, useFuncionarioDisponibilidade } from "@/hooks/useApi";

const Disponibilidade = () => {
  const { funcionarios, loading: loadingFuncs } = useFuncionarios();
  const [selectedFuncionarioId, setSelectedFuncionarioId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));

  const { disponibilidade, loading: loadingDisp } = useFuncionarioDisponibilidade(
    selectedFuncionarioId || null,
    selectedDate
  );

  if (loadingFuncs) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const selectedFuncionario = funcionarios.find((f) => f.id === selectedFuncionarioId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Disponibilidade</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Consulte os horários livres por funcionário
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-primary" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Funcionário</Label>
              <Select
                value={selectedFuncionarioId}
                onValueChange={setSelectedFuncionarioId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um funcionário" />
                </SelectTrigger>
                <SelectContent>
                  {funcionarios.map((f) => (
                    <SelectItem key={f.id} value={f.id}>
                      {f.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Data</Label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedFuncionarioId ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-primary" />
              {selectedFuncionario?.nome} —{" "}
              {format(new Date(selectedDate + "T12:00:00"), "EEEE, dd 'de' MMMM 'de' yyyy", {
                locale: ptBR,
              })}
            </CardTitle>
            {disponibilidade?.horarioTrabalho && (
              <CardDescription>
                Horário de trabalho: {disponibilidade.horarioTrabalho.inicio} –{" "}
                {disponibilidade.horarioTrabalho.fim}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {loadingDisp ? (
              <div className="flex justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : disponibilidade?.motivo ? (
              <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                <Info className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                <p className="text-sm text-muted-foreground">{disponibilidade.motivo}</p>
              </div>
            ) : disponibilidade?.slots && disponibilidade.slots.length > 0 ? (
              <div>
                <p className="text-sm text-muted-foreground mb-4">
                  <span className="font-medium text-foreground">{disponibilidade.slots.length}</span>{" "}
                  horário(s) disponível(is)
                </p>
                <div className="flex flex-wrap gap-2">
                  {disponibilidade.slots.map((slot) => (
                    <Badge
                      key={slot}
                      variant="outline"
                      className="text-sm py-1.5 px-3 bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-400 dark:border-green-800"
                    >
                      <Clock className="h-3.5 w-3.5 mr-1.5" />
                      {slot}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                <Clock className="h-10 w-10 mb-2 opacity-30" />
                <p className="text-sm">Nenhum horário disponível para este dia</p>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <UserCheck className="h-14 w-14 mb-3 opacity-20" />
          <p className="text-sm">Selecione um funcionário para ver a disponibilidade</p>
        </div>
      )}
    </div>
  );
};

export default Disponibilidade;
