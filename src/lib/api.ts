/**
 * Serviço de API centralizado para comunicação com o backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// ============================================================================
// TIPOS
// ============================================================================

export interface Client {
  id: number;
  name: string;
  phone: string;
  email: string;
  notes: string;
  lastVisit: string | null;
  totalVisits: number;
  createdAt: string;
}

export interface ServiceHistory {
  id: number;
  serviceDate: string;
  serviceName: string;
  servicePrice: number;
  status: 'REALIZADO' | 'CANCELADO';
}

export interface SpaService {
  id: number;
  name: string;
  description: string;
  category: string;
  duration: number;
  price: number;
  active: boolean;
}

export interface Appointment {
  id: number;
  clientId: number;
  clientName: string;
  clientPhone: string;
  serviceId: number;
  serviceName: string;
  servicePrice: number;
  date: string;
  time: string;
  room: string;
  status: 'PENDENTE' | 'CONFIRMADO' | 'CANCELADO' | 'REALIZADO';
  notes: string | null;
}

export interface Campaign {
  id: number;
  title: string;
  message: string;
  status: 'RASCUNHO' | 'AGENDADA' | 'ENVIADA';
  targetAudience: string;
  sentDate: string | null;
  scheduledDate: string | null;
  recipients: number;
  opens: number;
}

export interface DashboardStats {
  appointmentsToday: number;
  totalClients: number;
  activeConversations: number;
  confirmationRate: number;
  pendingAppointments: number;
  completedToday: number;
}

export interface WhatsAppContact {
  id: number;
  name: string;
  phone: string;
  status: 'ATIVO' | 'HUMANO' | 'AGUARDANDO' | 'FINALIZADO';
  stage: string;
  lastMessage: string;
  lastSeen?: string;
  unread: number;
  isClient?: boolean;
}

export interface WhatsAppKpis {
  contactsInFlow: number;
  humanAttendance: number;
  activeConversations: number;
  finishedToday: number;
  totalMessages?: number;
  sentMessages?: number;
  receivedMessages?: number;
  activeChats?: number;
}

export interface WhatsAppStatus {
  connected: boolean;
  instanceName: string;
  phoneNumber?: string;
  lastSync?: string;
  qrCode: string | null;
}

export interface Configuration {
  key: string;
  value: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
}

// ============================================================================
// CLIENTE HTTP
// ============================================================================

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('auth_token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options?.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new ApiError(response.status, error || `HTTP error! status: ${response.status}`);
  }

  // Handle empty responses
  const text = await response.text();
  if (!text) return {} as T;
  
  return JSON.parse(text);
}

// ============================================================================
// AUTH API
// ============================================================================

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await fetchApi<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return response;
  },

  requestAccess: (data: { name: string; email: string; phone: string }) =>
    fetchApi<{ message: string }>('/auth/request-access', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getCurrentUser: () => 
    fetchApi<LoginResponse['user']>('/auth/me'),
};

// ============================================================================
// DASHBOARD API
// ============================================================================

export const dashboardApi = {
  getStats: () => 
    fetchApi<DashboardStats>('/dashboard/stats'),

  getUpcomingAppointments: () => 
    fetchApi<Appointment[]>('/dashboard/upcoming-appointments'),
};

// ============================================================================
// CLIENTS API
// ============================================================================

export const clientsApi = {
  getAll: () => 
    fetchApi<Client[]>('/clients'),

  getById: (id: number) => 
    fetchApi<Client>(`/clients/${id}`),

  search: (query: string) => 
    fetchApi<Client[]>(`/clients/search?q=${encodeURIComponent(query)}`),

  getServiceHistory: (id: number) => 
    fetchApi<ServiceHistory[]>(`/clients/${id}/service-history`),

  create: (data: Omit<Client, 'id' | 'createdAt' | 'lastVisit' | 'totalVisits'>) =>
    fetchApi<Client>('/clients', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: number, data: Partial<Client>) =>
    fetchApi<Client>(`/clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    fetchApi<void>(`/clients/${id}`, {
      method: 'DELETE',
    }),
};

// ============================================================================
// SERVICES API
// ============================================================================

export const servicesApi = {
  getAll: () => 
    fetchApi<SpaService[]>('/services'),

  getById: (id: number) => 
    fetchApi<SpaService>(`/services/${id}`),

  getByCategory: (category: string) => 
    fetchApi<SpaService[]>(`/services/category/${encodeURIComponent(category)}`),

  getCategories: () => 
    fetchApi<string[]>('/categories'),

  create: (data: Omit<SpaService, 'id'>) =>
    fetchApi<SpaService>('/services', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: number, data: Partial<SpaService>) =>
    fetchApi<SpaService>(`/services/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  toggleActive: (id: number) =>
    fetchApi<SpaService>(`/services/${id}/toggle-active`, {
      method: 'PATCH',
    }),

  delete: (id: number) =>
    fetchApi<void>(`/services/${id}`, {
      method: 'DELETE',
    }),
};

// ============================================================================
// APPOINTMENTS API
// ============================================================================

export const appointmentsApi = {
  getAll: () => 
    fetchApi<Appointment[]>('/appointments'),

  getById: (id: number) => 
    fetchApi<Appointment>(`/appointments/${id}`),

  getByDate: (date: string) => 
    fetchApi<Appointment[]>(`/appointments/date/${date}`),

  getByDateRange: (startDate: string, endDate: string) => 
    fetchApi<Appointment[]>(`/appointments/range?startDate=${startDate}&endDate=${endDate}`),

  getToday: () => 
    fetchApi<Appointment[]>('/appointments/today'),

  getByStatus: (status: string) => 
    fetchApi<Appointment[]>(`/appointments/status/${status}`),

  getRooms: () => 
    fetchApi<string[]>('/rooms'),

  getTimeSlots: () => 
    fetchApi<string[]>('/time-slots'),

  create: (data: { clientId: number; serviceId: number; date: string; time: string; room: string; notes?: string }) =>
    fetchApi<Appointment>('/appointments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: number, data: Partial<{ clientId: number; serviceId: number; date: string; time: string; room: string; status: string; notes: string }>) =>
    fetchApi<Appointment>(`/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  updateStatus: (id: number, status: string) =>
    fetchApi<Appointment>(`/appointments/${id}/status?status=${status}`, {
      method: 'PATCH',
    }),

  delete: (id: number) =>
    fetchApi<void>(`/appointments/${id}`, {
      method: 'DELETE',
    }),
};

// ============================================================================
// CAMPAIGNS API
// ============================================================================

export const campaignsApi = {
  getAll: () => 
    fetchApi<Campaign[]>('/campaigns'),

  getById: (id: number) => 
    fetchApi<Campaign>(`/campaigns/${id}`),

  getByStatus: (status: string) => 
    fetchApi<Campaign[]>(`/campaigns/status/${status}`),

  getTargetAudiences: () => 
    fetchApi<{ value: string; label: string }[]>('/target-audiences'),

  create: (data: { title: string; message: string; targetAudience: string; scheduledDate?: string }) =>
    fetchApi<Campaign>('/campaigns', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: number, data: Partial<Campaign>) =>
    fetchApi<Campaign>(`/campaigns/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  send: (id: number) =>
    fetchApi<Campaign>(`/campaigns/${id}/send`, {
      method: 'POST',
    }),

  delete: (id: number) =>
    fetchApi<void>(`/campaigns/${id}`, {
      method: 'DELETE',
    }),
};

// ============================================================================
// WHATSAPP API
// ============================================================================

export const whatsappApi = {
  getKpis: () => 
    fetchApi<WhatsAppKpis>('/whatsapp/kpis'),

  getContacts: () => 
    fetchApi<WhatsAppContact[]>('/whatsapp/contacts'),

  getStatus: () => 
    fetchApi<WhatsAppStatus>('/whatsapp/status'),

  reconnect: () =>
    fetchApi<{ success: boolean }>('/whatsapp/reconnect', {
      method: 'POST',
    }),

  sendMessage: (phone: string, message: string) =>
    fetchApi<{ success: boolean }>('/whatsapp/send', {
      method: 'POST',
      body: JSON.stringify({ phone, message }),
    }),
};

// ============================================================================
// CONFIGURATIONS API
// ============================================================================

export const configurationsApi = {
  getAll: () => 
    fetchApi<Configuration[]>('/configurations'),

  getByKey: (key: string) =>
    fetchApi<Configuration>(`/configurations/${encodeURIComponent(key)}`),

  save: (key: string, value: string) =>
    fetchApi<Configuration>('/configurations', {
      method: 'POST',
      body: JSON.stringify({ key, value }),
    }),

  saveAll: (configurations: Configuration[]) =>
    fetchApi<Configuration[]>('/configurations/batch', {
      method: 'POST',
      body: JSON.stringify(configurations),
    }),
};

// ============================================================================
// SYSTEM API
// ============================================================================

export const systemApi = {
  health: () => 
    fetchApi<{ status: string; timestamp: string }>('/health'),
};
