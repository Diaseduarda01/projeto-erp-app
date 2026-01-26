import { useState, useEffect, useCallback } from 'react';
import { 
  dashboardApi, 
  clientsApi, 
  servicesApi, 
  appointmentsApi, 
  campaignsApi, 
  whatsappApi, 
  configurationsApi,
  type DashboardStats,
  type Appointment,
  type Client,
  type SpaService,
  type Campaign,
  type WhatsAppContact,
  type WhatsAppKpis,
  type Configuration,
  type ServiceHistory
} from '@/lib/api';

// ============================================================================
// GENERIC HOOK FOR API CALLS
// ============================================================================

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

function useApi<T>(fetchFn: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  const refetch = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await fetchFn();
      setState({ data, loading: false, error: null });
    } catch (err) {
      setState({ data: null, loading: false, error: err instanceof Error ? err.message : 'Erro desconhecido' });
    }
  }, [fetchFn]);

  useEffect(() => {
    refetch();
  }, deps);

  return { ...state, refetch };
}

// ============================================================================
// DASHBOARD HOOKS
// ============================================================================

export function useDashboardStats() {
  return useApi<DashboardStats>(() => dashboardApi.getStats(), []);
}

export function useUpcomingAppointments() {
  return useApi<Appointment[]>(() => dashboardApi.getUpcomingAppointments(), []);
}

// ============================================================================
// CLIENTS HOOKS
// ============================================================================

export function useClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const data = await clientsApi.getAll();
      setClients(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar clientes');
    } finally {
      setLoading(false);
    }
  }, []);

  const searchClients = useCallback(async (query: string) => {
    if (!query.trim()) {
      return fetchClients();
    }
    setLoading(true);
    try {
      const data = await clientsApi.search(query);
      setClients(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar clientes');
    } finally {
      setLoading(false);
    }
  }, [fetchClients]);

  const createClient = useCallback(async (data: Omit<Client, 'id' | 'createdAt' | 'lastVisit' | 'totalVisits'>) => {
    const newClient = await clientsApi.create(data);
    setClients(prev => [...prev, newClient]);
    return newClient;
  }, []);

  const updateClient = useCallback(async (id: number, data: Partial<Client>) => {
    const updated = await clientsApi.update(id, data);
    setClients(prev => prev.map(c => c.id === id ? updated : c));
    return updated;
  }, []);

  const deleteClient = useCallback(async (id: number) => {
    await clientsApi.delete(id);
    setClients(prev => prev.filter(c => c.id !== id));
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  return {
    clients,
    loading,
    error,
    refetch: fetchClients,
    searchClients,
    createClient,
    updateClient,
    deleteClient,
  };
}

export function useClientServiceHistory(clientId: number | null) {
  const [history, setHistory] = useState<ServiceHistory[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (clientId) {
      setLoading(true);
      clientsApi.getServiceHistory(clientId)
        .then(setHistory)
        .catch(() => setHistory([]))
        .finally(() => setLoading(false));
    } else {
      setHistory([]);
    }
  }, [clientId]);

  return { history, loading };
}

// ============================================================================
// SERVICES HOOKS
// ============================================================================

export function useServices() {
  const [services, setServices] = useState<SpaService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const data = await servicesApi.getAll();
      setServices(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar serviços');
    } finally {
      setLoading(false);
    }
  }, []);

  const createService = useCallback(async (data: Omit<SpaService, 'id'>) => {
    const newService = await servicesApi.create(data);
    setServices(prev => [...prev, newService]);
    return newService;
  }, []);

  const updateService = useCallback(async (id: number, data: Partial<SpaService>) => {
    const updated = await servicesApi.update(id, data);
    setServices(prev => prev.map(s => s.id === id ? updated : s));
    return updated;
  }, []);

  const toggleServiceActive = useCallback(async (id: number) => {
    const updated = await servicesApi.toggleActive(id);
    setServices(prev => prev.map(s => s.id === id ? updated : s));
    return updated;
  }, []);

  const deleteService = useCallback(async (id: number) => {
    await servicesApi.delete(id);
    setServices(prev => prev.filter(s => s.id !== id));
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  return {
    services,
    loading,
    error,
    refetch: fetchServices,
    createService,
    updateService,
    toggleServiceActive,
    deleteService,
  };
}

export function useCategories() {
  return useApi<string[]>(() => servicesApi.getCategories(), []);
}

// ============================================================================
// APPOINTMENTS HOOKS
// ============================================================================

export function useAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await appointmentsApi.getAll();
      setAppointments(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar agendamentos');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchByDate = useCallback(async (date: string) => {
    setLoading(true);
    try {
      const data = await appointmentsApi.getByDate(date);
      setAppointments(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar agendamentos');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchByDateRange = useCallback(async (startDate: string, endDate: string) => {
    setLoading(true);
    try {
      const data = await appointmentsApi.getByDateRange(startDate, endDate);
      setAppointments(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar agendamentos');
    } finally {
      setLoading(false);
    }
  }, []);

  const createAppointment = useCallback(async (data: { clientId: number; serviceId: number; date: string; time: string; room: string; notes?: string }) => {
    const newAppointment = await appointmentsApi.create(data);
    setAppointments(prev => [...prev, newAppointment]);
    return newAppointment;
  }, []);

  const updateAppointment = useCallback(async (id: number, data: Partial<Appointment>) => {
    const updated = await appointmentsApi.update(id, data);
    setAppointments(prev => prev.map(a => a.id === id ? updated : a));
    return updated;
  }, []);

  const updateAppointmentStatus = useCallback(async (id: number, status: string) => {
    const updated = await appointmentsApi.updateStatus(id, status);
    setAppointments(prev => prev.map(a => a.id === id ? updated : a));
    return updated;
  }, []);

  const deleteAppointment = useCallback(async (id: number) => {
    await appointmentsApi.delete(id);
    setAppointments(prev => prev.filter(a => a.id !== id));
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  return {
    appointments,
    loading,
    error,
    refetch: fetchAppointments,
    fetchByDate,
    fetchByDateRange,
    createAppointment,
    updateAppointment,
    updateAppointmentStatus,
    deleteAppointment,
  };
}

export function useRooms() {
  return useApi<string[]>(() => appointmentsApi.getRooms(), []);
}

export function useTimeSlots() {
  return useApi<string[]>(() => appointmentsApi.getTimeSlots(), []);
}

// ============================================================================
// CAMPAIGNS HOOKS
// ============================================================================

export function useCampaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const data = await campaignsApi.getAll();
      setCampaigns(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar campanhas');
    } finally {
      setLoading(false);
    }
  }, []);

  const createCampaign = useCallback(async (data: { title: string; message: string; targetAudience: string; scheduledDate?: string }) => {
    const newCampaign = await campaignsApi.create(data);
    setCampaigns(prev => [...prev, newCampaign]);
    return newCampaign;
  }, []);

  const updateCampaign = useCallback(async (id: number, data: Partial<Campaign>) => {
    const updated = await campaignsApi.update(id, data);
    setCampaigns(prev => prev.map(c => c.id === id ? updated : c));
    return updated;
  }, []);

  const sendCampaign = useCallback(async (id: number) => {
    const updated = await campaignsApi.send(id);
    setCampaigns(prev => prev.map(c => c.id === id ? updated : c));
    return updated;
  }, []);

  const deleteCampaign = useCallback(async (id: number) => {
    await campaignsApi.delete(id);
    setCampaigns(prev => prev.filter(c => c.id !== id));
  }, []);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  return {
    campaigns,
    loading,
    error,
    refetch: fetchCampaigns,
    createCampaign,
    updateCampaign,
    sendCampaign,
    deleteCampaign,
  };
}

export function useTargetAudiences() {
  return useApi<{ value: string; label: string }[]>(() => campaignsApi.getTargetAudiences(), []);
}

// ============================================================================
// WHATSAPP HOOKS
// ============================================================================

export function useWhatsAppKpis() {
  return useApi<WhatsAppKpis>(() => whatsappApi.getKpis(), []);
}

export function useWhatsAppContacts() {
  const [contacts, setContacts] = useState<WhatsAppContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await whatsappApi.getContacts();
      setContacts(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar contatos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  return { contacts, loading, error, refetch: fetchContacts };
}

export function useWhatsAppStatus() {
  return useApi(() => whatsappApi.getStatus(), []);
}

// ============================================================================
// CONFIGURATIONS HOOKS
// ============================================================================

export function useConfigurations() {
  const [configurations, setConfigurations] = useState<Configuration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchConfig = useCallback(async () => {
    setLoading(true);
    try {
      const data = await configurationsApi.getAll();
      setConfigurations(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar configurações');
    } finally {
      setLoading(false);
    }
  }, []);

  const saveConfiguration = useCallback(async (key: string, value: string) => {
    setSaving(true);
    try {
      const saved = await configurationsApi.save(key, value);
      setConfigurations(prev => {
        const existing = prev.findIndex(c => c.key === key);
        if (existing >= 0) {
          return prev.map((c, i) => i === existing ? saved : c);
        }
        return [...prev, saved];
      });
      return saved;
    } finally {
      setSaving(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  return { configurations, loading, error, saving, refetch: fetchConfig, saveConfiguration };
}
