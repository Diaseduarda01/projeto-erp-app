import { useState } from "react";
import { format, isBefore, isToday, addDays, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Cake, Gift, Calendar, ChevronRight, Phone, MessageCircle, Bell, BellOff } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface Client {
  id: number;
  name: string;
  phone: string;
  email?: string;
  birthDate?: string;
  photo?: string;
}

interface BirthdayClientCardProps {
  client: Client;
  daysUntil: number;
  onSendMessage?: (client: Client) => void;
  onCall?: (client: Client) => void;
}

function BirthdayClientCard({ client, daysUntil, onSendMessage, onCall }: BirthdayClientCardProps) {
  const isTodays = daysUntil === 0;
  const initials = client.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg border transition-colors",
        isTodays
          ? "bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 border-pink-200 dark:border-pink-800"
          : "hover:bg-muted/50"
      )}
    >
      <div className="relative">
        <Avatar className="h-10 w-10">
          <AvatarImage src={client.photo} alt={client.name} />
          <AvatarFallback className="bg-primary/10 text-primary text-sm">
            {initials}
          </AvatarFallback>
        </Avatar>
        {isTodays && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-pink-500 text-[10px] text-white">
            🎂
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{client.name}</p>
        <p className="text-xs text-muted-foreground">
          {client.birthDate && format(parseISO(client.birthDate), "dd 'de' MMMM", { locale: ptBR })}
        </p>
      </div>

      <div className="flex items-center gap-1">
        {isTodays ? (
          <Badge className="bg-pink-500 text-white text-xs">Hoje!</Badge>
        ) : (
          <Badge variant="outline" className="text-xs">
            {daysUntil === 1 ? "Amanhã" : `${daysUntil} dias`}
          </Badge>
        )}
      </div>

      <div className="flex gap-1">
        {onSendMessage && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onSendMessage(client)}
          >
            <MessageCircle className="h-4 w-4" />
          </Button>
        )}
        {onCall && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onCall(client)}
          >
            <Phone className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

interface BirthdayWidgetProps {
  clients: Client[];
  daysAhead?: number;
  onSendMessage?: (client: Client) => void;
  onCall?: (client: Client) => void;
  onViewAll?: () => void;
}

// Calcula dias até o próximo aniversário
function getDaysUntilBirthday(birthDateStr: string): number {
  const today = new Date();
  const birthDate = parseISO(birthDateStr);
  
  // Próximo aniversário neste ano
  let nextBirthday = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());
  
  // Se já passou, vai para o próximo ano
  if (isBefore(nextBirthday, today) && !isToday(nextBirthday)) {
    nextBirthday = new Date(today.getFullYear() + 1, birthDate.getMonth(), birthDate.getDate());
  }
  
  // Calcula diferença em dias
  const diffTime = nextBirthday.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function BirthdayWidget({
  clients,
  daysAhead = 30,
  onSendMessage,
  onCall,
  onViewAll,
}: BirthdayWidgetProps) {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Filtra clientes com aniversário próximo
  const upcomingBirthdays = clients
    .filter((client) => client.birthDate)
    .map((client) => ({
      ...client,
      daysUntil: getDaysUntilBirthday(client.birthDate!),
    }))
    .filter((client) => client.daysUntil <= daysAhead)
    .sort((a, b) => a.daysUntil - b.daysUntil);

  const todaysBirthdays = upcomingBirthdays.filter((c) => c.daysUntil === 0);
  const thisWeekBirthdays = upcomingBirthdays.filter((c) => c.daysUntil > 0 && c.daysUntil <= 7);
  const laterBirthdays = upcomingBirthdays.filter((c) => c.daysUntil > 7);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-pink-100 dark:bg-pink-900/30">
              <Cake className="h-4 w-4 text-pink-600 dark:text-pink-400" />
            </div>
            <div>
              <CardTitle className="text-base">Aniversariantes</CardTitle>
              <CardDescription className="text-xs">
                Próximos {daysAhead} dias
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-8"
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            >
              {notificationsEnabled ? (
                <Bell className="h-4 w-4" />
              ) : (
                <BellOff className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {upcomingBirthdays.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <Gift className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhum aniversário nos próximos {daysAhead} dias</p>
          </div>
        ) : (
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-4">
              {todaysBirthdays.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-medium text-pink-600 dark:text-pink-400 flex items-center gap-1">
                    <span className="animate-bounce">🎉</span> Hoje ({todaysBirthdays.length})
                  </h4>
                  {todaysBirthdays.map((client) => (
                    <BirthdayClientCard
                      key={client.id}
                      client={client}
                      daysUntil={client.daysUntil}
                      onSendMessage={onSendMessage}
                      onCall={onCall}
                    />
                  ))}
                </div>
              )}

              {thisWeekBirthdays.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-medium text-muted-foreground">
                    Esta semana ({thisWeekBirthdays.length})
                  </h4>
                  {thisWeekBirthdays.map((client) => (
                    <BirthdayClientCard
                      key={client.id}
                      client={client}
                      daysUntil={client.daysUntil}
                      onSendMessage={onSendMessage}
                      onCall={onCall}
                    />
                  ))}
                </div>
              )}

              {laterBirthdays.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-medium text-muted-foreground">
                    Em breve ({laterBirthdays.length})
                  </h4>
                  {laterBirthdays.slice(0, 5).map((client) => (
                    <BirthdayClientCard
                      key={client.id}
                      client={client}
                      daysUntil={client.daysUntil}
                      onSendMessage={onSendMessage}
                      onCall={onCall}
                    />
                  ))}
                  {laterBirthdays.length > 5 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs"
                      onClick={onViewAll}
                    >
                      Ver mais {laterBirthdays.length - 5} aniversariantes
                      <ChevronRight className="h-3 w-3 ml-1" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

// Badge para mostrar próximo aniversário na lista de clientes
interface BirthdayBadgeProps {
  birthDate: string;
}

export function BirthdayBadge({ birthDate }: BirthdayBadgeProps) {
  const daysUntil = getDaysUntilBirthday(birthDate);

  if (daysUntil > 30) return null;

  if (daysUntil === 0) {
    return (
      <Badge className="bg-pink-500 text-white text-[10px] px-1.5">
        🎂 Hoje!
      </Badge>
    );
  }

  if (daysUntil <= 7) {
    return (
      <Badge variant="outline" className="text-pink-600 border-pink-300 text-[10px] px-1.5">
        🎂 {daysUntil}d
      </Badge>
    );
  }

  return null;
}
