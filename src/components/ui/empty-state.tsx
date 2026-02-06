import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Calendar,
  Users,
  MessageSquare,
  Search,
  FileText,
  Inbox,
  Sparkles,
  Plus,
} from "lucide-react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 px-4 text-center",
        className
      )}
    >
      {icon && (
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-medium text-foreground mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-sm mb-4">
          {description}
        </p>
      )}
      {action && (
        <Button variant="gold" onClick={action.onClick}>
          <Plus className="mr-2 h-4 w-4" />
          {action.label}
        </Button>
      )}
    </div>
  );
}

// Estados vazios pré-configurados
export function NoAppointments({ onAdd }: { onAdd?: () => void }) {
  return (
    <EmptyState
      icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
      title="Nenhum agendamento"
      description="Não há agendamentos para o período selecionado."
      action={onAdd ? { label: "Novo Agendamento", onClick: onAdd } : undefined}
    />
  );
}

export function NoClients({ onAdd }: { onAdd?: () => void }) {
  return (
    <EmptyState
      icon={<Users className="h-8 w-8 text-muted-foreground" />}
      title="Nenhuma cliente encontrada"
      description="Cadastre suas clientes para começar a gerenciar agendamentos."
      action={onAdd ? { label: "Nova Cliente", onClick: onAdd } : undefined}
    />
  );
}

export function NoServices({ onAdd }: { onAdd?: () => void }) {
  return (
    <EmptyState
      icon={<Sparkles className="h-8 w-8 text-muted-foreground" />}
      title="Nenhum serviço cadastrado"
      description="Adicione os serviços oferecidos pelo seu spa."
      action={onAdd ? { label: "Novo Serviço", onClick: onAdd } : undefined}
    />
  );
}

export function NoCampaigns({ onAdd }: { onAdd?: () => void }) {
  return (
    <EmptyState
      icon={<MessageSquare className="h-8 w-8 text-muted-foreground" />}
      title="Nenhuma campanha"
      description="Crie campanhas de marketing para engajar suas clientes."
      action={onAdd ? { label: "Nova Campanha", onClick: onAdd } : undefined}
    />
  );
}

export function NoSearchResults({ query }: { query?: string }) {
  return (
    <EmptyState
      icon={<Search className="h-8 w-8 text-muted-foreground" />}
      title="Nenhum resultado encontrado"
      description={
        query
          ? `Não encontramos resultados para "${query}". Tente usar outros termos.`
          : "Não encontramos resultados para sua busca."
      }
    />
  );
}

export function NoMessages() {
  return (
    <EmptyState
      icon={<Inbox className="h-8 w-8 text-muted-foreground" />}
      title="Nenhuma mensagem"
      description="Quando suas clientes enviarem mensagens, elas aparecerão aqui."
    />
  );
}

export function NoData({ title, description }: { title?: string; description?: string }) {
  return (
    <EmptyState
      icon={<FileText className="h-8 w-8 text-muted-foreground" />}
      title={title || "Sem dados"}
      description={description || "Não há dados para exibir no momento."}
    />
  );
}
