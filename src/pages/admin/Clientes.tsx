import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Plus, Phone, Calendar, User, MoreHorizontal, Pencil, Trash2, MessageSquare, Clock, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ServiceHistory {
  id: number;
  date: string;
  service: string;
  price: number;
  status: "realizado" | "cancelado";
}

interface Client {
  id: number;
  name: string;
  phone: string;
  email: string;
  lastVisit: string;
  totalVisits: number;
  notes: string;
  serviceHistory: ServiceHistory[];
}

const initialClients: Client[] = [
  {
    id: 1,
    name: "Maria Silva",
    phone: "(11) 99999-1111",
    email: "maria@email.com",
    lastVisit: "20/01/2026",
    totalVisits: 12,
    notes: "Cliente VIP, prefere horários pela manhã",
    serviceHistory: [
      { id: 1, date: "20/01/2026", service: "Limpeza de Pele", price: 150, status: "realizado" },
      { id: 2, date: "15/01/2026", service: "Massagem Relaxante", price: 200, status: "realizado" },
      { id: 3, date: "08/01/2026", service: "Detox Facial", price: 180, status: "realizado" },
      { id: 4, date: "02/01/2026", service: "Drenagem Linfática", price: 170, status: "realizado" },
      { id: 5, date: "20/12/2025", service: "Limpeza de Pele", price: 150, status: "realizado" },
    ],
  },
  {
    id: 2,
    name: "Ana Costa",
    phone: "(11) 99999-2222",
    email: "ana@email.com",
    lastVisit: "18/01/2026",
    totalVisits: 8,
    notes: "",
    serviceHistory: [
      { id: 1, date: "18/01/2026", service: "Massagem Modeladora", price: 180, status: "realizado" },
      { id: 2, date: "10/01/2026", service: "Drenagem Linfática", price: 170, status: "realizado" },
      { id: 3, date: "05/01/2026", service: "Massagem Relaxante", price: 200, status: "cancelado" },
    ],
  },
  {
    id: 3,
    name: "Juliana Santos",
    phone: "(11) 99999-3333",
    email: "juliana@email.com",
    lastVisit: "15/01/2026",
    totalVisits: 5,
    notes: "Alergia a produtos com parabenos",
    serviceHistory: [
      { id: 1, date: "15/01/2026", service: "Limpeza de Pele", price: 150, status: "realizado" },
      { id: 2, date: "08/01/2026", service: "Hidratação Facial", price: 130, status: "realizado" },
    ],
  },
  {
    id: 4,
    name: "Carla Oliveira",
    phone: "(11) 99999-4444",
    email: "carla@email.com",
    lastVisit: "10/01/2026",
    totalVisits: 15,
    notes: "",
    serviceHistory: [
      { id: 1, date: "10/01/2026", service: "Day Spa Completo", price: 450, status: "realizado" },
      { id: 2, date: "03/01/2026", service: "Massagem Relaxante", price: 200, status: "realizado" },
      { id: 3, date: "28/12/2025", service: "Detox Facial", price: 180, status: "realizado" },
      { id: 4, date: "20/12/2025", service: "Limpeza de Pele", price: 150, status: "realizado" },
    ],
  },
  {
    id: 5,
    name: "Patricia Lima",
    phone: "(11) 99999-5555",
    email: "patricia@email.com",
    lastVisit: "05/01/2026",
    totalVisits: 3,
    notes: "Nova cliente, indicação da Maria Silva",
    serviceHistory: [
      { id: 1, date: "05/01/2026", service: "Limpeza de Pele", price: 150, status: "realizado" },
      { id: 2, date: "02/01/2026", service: "Massagem Relaxante", price: 200, status: "realizado" },
    ],
  },
];

const Clientes = () => {
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [viewingClient, setViewingClient] = useState<Client | null>(null);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    notes: "",
  });

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.phone.includes(searchTerm) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenDialog = (client?: Client) => {
    if (client) {
      setEditingClient(client);
      setFormData({
        name: client.name,
        phone: client.phone,
        email: client.email,
        notes: client.notes,
      });
    } else {
      setEditingClient(null);
      setFormData({
        name: "",
        phone: "",
        email: "",
        notes: "",
      });
    }
    setIsDialogOpen(true);
  };

  const handleSaveClient = () => {
    const today = new Date().toLocaleDateString("pt-BR");
    
    if (editingClient) {
      setClients(
        clients.map((c) =>
          c.id === editingClient.id
            ? {
                ...c,
                name: formData.name,
                phone: formData.phone,
                email: formData.email,
                notes: formData.notes,
              }
            : c
        )
      );
    } else {
      const newClient: Client = {
        id: Math.max(...clients.map((c) => c.id), 0) + 1,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        notes: formData.notes,
        lastVisit: today,
        totalVisits: 0,
        serviceHistory: [],
      };
      setClients([...clients, newClient]);
    }
    setIsDialogOpen(false);
  };

  const handleDeleteClient = () => {
    if (clientToDelete) {
      setClients(clients.filter((c) => c.id !== clientToDelete.id));
      setIsDeleteDialogOpen(false);
      setClientToDelete(null);
    }
  };

  const handleViewClient = (client: Client) => {
    setViewingClient(client);
    setIsViewDialogOpen(true);
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const getTotalSpent = (history: ServiceHistory[]) => {
    return history
      .filter((s) => s.status === "realizado")
      .reduce((acc, s) => acc + s.price, 0);
  };

  const totalClients = clients.length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-medium text-foreground">Clientes</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie sua base de clientes
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="gold" onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Nova Cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif">
                {editingClient ? "Editar Cliente" : "Nova Cliente"}
              </DialogTitle>
              <DialogDescription>
                {editingClient
                  ? "Atualize as informações da cliente"
                  : "Cadastre uma nova cliente"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Nome completo</Label>
                <Input
                  placeholder="Nome da cliente"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Telefone (WhatsApp)</Label>
                <Input
                  placeholder="(11) 99999-9999"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>E-mail</Label>
                <Input
                  type="email"
                  placeholder="email@exemplo.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Observações</Label>
                <Textarea
                  placeholder="Observações sobre a cliente (opcional)"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button variant="gold" onClick={handleSaveClient}>
                {editingClient ? "Salvar Alterações" : "Cadastrar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-serif font-medium text-foreground">{totalClients}</p>
                <p className="text-sm text-muted-foreground">Total de Clientes</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-serif font-medium text-foreground">12</p>
                <p className="text-sm text-muted-foreground">Novas este mês</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Phone className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-serif font-medium text-foreground">89%</p>
                <p className="text-sm text-muted-foreground">Taxa de retorno</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Table */}
      <Card className="shadow-card">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <CardTitle className="font-serif">Lista de Clientes</CardTitle>
            <div className="relative sm:ml-auto sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar cliente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Telefone</TableHead>
                  <TableHead className="hidden md:table-cell">E-mail</TableHead>
                  <TableHead className="hidden sm:table-cell">Última Visita</TableHead>
                  <TableHead className="hidden sm:table-cell">Atendimentos</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{client.name}</p>
                        {client.notes && (
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {client.notes}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{client.phone}</TableCell>
                    <TableCell className="hidden md:table-cell">{client.email}</TableCell>
                    <TableCell className="hidden sm:table-cell">{client.lastVisit}</TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="outline">{client.totalVisits}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewClient(client)}>
                            <User className="mr-2 h-4 w-4" />
                            Ver Detalhes
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleOpenDialog(client)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Enviar WhatsApp
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => {
                              setClientToDelete(client);
                              setIsDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredClients.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <p className="text-muted-foreground">Nenhum cliente encontrado</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* View Client Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif">Detalhes da Cliente</DialogTitle>
          </DialogHeader>
          {viewingClient && (
            <div className="space-y-4 py-2">
              {/* Client Info */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="h-7 w-7 text-primary" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-medium truncate">{viewingClient.name}</h3>
                  <p className="text-sm text-muted-foreground truncate">{viewingClient.email}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 bg-muted/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Telefone</p>
                  <p className="font-medium text-sm truncate">{viewingClient.phone}</p>
                </div>
                <div className="p-2.5 bg-muted/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Atendimentos</p>
                  <p className="font-medium text-sm">{viewingClient.totalVisits}</p>
                </div>
                <div className="p-2.5 bg-muted/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Última Visita</p>
                  <p className="font-medium text-sm">{viewingClient.lastVisit}</p>
                </div>
                <div className="p-2.5 bg-primary/10 rounded-lg">
                  <p className="text-xs text-muted-foreground">Total Gasto</p>
                  <p className="font-medium text-sm text-primary">
                    {formatPrice(getTotalSpent(viewingClient.serviceHistory))}
                  </p>
                </div>
              </div>

              {viewingClient.notes && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Observações</p>
                  <p className="text-sm bg-muted p-2.5 rounded-lg">{viewingClient.notes}</p>
                </div>
              )}

              {/* Service History */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <h4 className="font-medium text-sm">Histórico de Serviços</h4>
                </div>
                
                {viewingClient.serviceHistory.length > 0 ? (
                  <ScrollArea className="h-[180px] rounded-lg border">
                    <div className="p-2 space-y-1.5">
                      {viewingClient.serviceHistory.map((service) => (
                        <div
                          key={service.id}
                          className={cn(
                            "flex flex-col sm:flex-row sm:items-center sm:justify-between p-2.5 rounded-lg gap-2",
                            service.status === "realizado" ? "bg-muted/50" : "bg-red-50"
                          )}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Calendar className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                            <span className="text-xs text-muted-foreground flex-shrink-0">{service.date}</span>
                            <span className="text-sm font-medium truncate">{service.service}</span>
                          </div>
                          <div className="flex items-center gap-2 justify-end">
                            <span className="text-sm font-medium">
                              {formatPrice(service.price)}
                            </span>
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-xs flex-shrink-0",
                                service.status === "realizado"
                                  ? "bg-green-100 text-green-700 border-green-200"
                                  : "bg-red-100 text-red-700 border-red-200"
                              )}
                            >
                              {service.status === "realizado" ? "Realizado" : "Cancelado"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="text-center py-6 border rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Nenhum serviço realizado ainda
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Fechar
            </Button>
            <Button
              variant="gold"
              onClick={() => {
                setIsViewDialogOpen(false);
                if (viewingClient) handleOpenDialog(viewingClient);
              }}
            >
              Editar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir a cliente "{clientToDelete?.name}"?
              Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDeleteClient}>
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Clientes;
