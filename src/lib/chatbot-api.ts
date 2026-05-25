const CHATBOT_URL = import.meta.env.VITE_CHATBOT_URL || 'http://localhost:8085';
const CHATBOT_KEY = import.meta.env.VITE_CHATBOT_KEY || '';

export class ChatbotApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'ChatbotApiError';
  }
}

async function chatbotRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${CHATBOT_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Internal-Key': CHATBOT_KEY,
      ...(options.headers as Record<string, string> ?? {}),
    },
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try { const b = await res.json(); msg = b.message || msg; } catch {}
    throw new ChatbotApiError(res.status, msg);
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return text ? JSON.parse(text) : undefined;
}

async function chatbotUpload(path: string, formData: FormData): Promise<void> {
  const res = await fetch(`${CHATBOT_URL}${path}`, {
    method: 'POST',
    headers: { 'X-Internal-Key': CHATBOT_KEY },
    body: formData,
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try { const b = await res.json(); msg = b.message || msg; } catch {}
    throw new ChatbotApiError(res.status, msg);
  }
}

// ─── Tipos ────────────────────────────────────────────────────────────────────

export type SessionStatus = 'NEW' | 'ACTIVE' | 'COMPLETED' | 'HANDOFF';
export type MessageDirection = 'INBOUND' | 'OUTBOUND';
export type InboxEventType = 'SESSION_STARTED' | 'MESSAGE_RECEIVED' | 'STATUS_CHANGED';

export interface InboxEventPayload {
  sessionId: string;
  phoneNumber: string;
  status: SessionStatus;
  currentStepKey: string;
  lastActivity: string;
  eventType: InboxEventType;
}

export interface ChatMessage {
  id: string;
  direction: MessageDirection;
  text: string;
  createdAt: string;
}

export interface SessionSummary {
  id: string;
  phoneNumber: string;
  status: SessionStatus;
  currentStepKey: string;
  lastActivity: string;
  lastMessage: ChatMessage | null;
}

export interface PagedMessages {
  content: ChatMessage[];
  totalElements: number;
  number: number;
  totalPages: number;
}

export interface WhatsAppStatus {
  state: string;
}

export interface WhatsAppConnectResult {
  connected: boolean;
  qrCode: string | null;
  pairingCode: string | null;
}

// ─── Sessions ─────────────────────────────────────────────────────────────────

export const sessionsApi = {
  list: (companyId: string) =>
    chatbotRequest<SessionSummary[]>(`/api/sessions?companyId=${companyId}`),

  messages: (sessionId: string, page = 0) =>
    chatbotRequest<PagedMessages>(`/api/sessions/${sessionId}/messages?page=${page}&size=50`),

  handoff: (sessionId: string) =>
    chatbotRequest<void>(`/api/sessions/${sessionId}/handoff`, { method: 'PATCH' }),

  reativar: (sessionId: string) =>
    chatbotRequest<void>(`/api/sessions/${sessionId}/reativar`, { method: 'PATCH' }),

  enviarMensagem: (sessionId: string, texto: string) =>
    chatbotRequest<void>(`/api/sessions/${sessionId}/mensagem`, {
      method: 'POST',
      body: JSON.stringify({ texto }),
    }),

  enviarMidia: (sessionId: string, formData: FormData) =>
    chatbotUpload(`/api/sessions/${sessionId}/midia`, formData),
};

// ─── Flow Builder ─────────────────────────────────────────────────────────────

export type StepType = 'MENU' | 'INPUT' | 'ACTION' | 'END';
export type InputType = 'TEXT' | 'PHONE' | 'DATE' | 'NUMBER' | 'EMAIL';
export type ActionType =
  | 'CARREGAR_DADOS_EMPRESA'
  | 'LISTAR_SERVICOS'
  | 'BUSCAR_OU_CRIAR_CLIENTE'
  | 'VERIFICAR_DISPONIBILIDADE'
  | 'CRIAR_AGENDAMENTO'
  | 'LISTAR_AGENDAMENTOS'
  | 'CANCELAR_AGENDAMENTO';

export interface FlowTransition {
  id: string;
  flowStepId: string;
  trigger: string;
  nextStepKey: string;
  sortOrder: number;
}

export interface FlowStep {
  id: string;
  companyId: string;
  stepKey: string;
  type: StepType;
  messageTemplate: string;
  inputType?: InputType | null;
  sessionDataKey?: string | null;
  defaultNextStepKey?: string | null;
  actionType?: ActionType | null;
  transitions: FlowTransition[];
}

export interface Company {
  id: string;
  name: string;
  evolutionInstanceName: string;
  evolutionApiKey?: string | null;
  channelType: string;
  erpEmpresaId?: string | null;
  endereco?: string | null;
  horarioFuncionamento?: string | null;
  telefoneContato?: string | null;
  welcomeStepKey: string;
  active: boolean;
}

export interface CreateCompanyRequest {
  name: string;
  evolutionInstanceName: string;
  evolutionApiKey?: string | null;
  channelType?: string;
  welcomeStepKey?: string;
  erpEmpresaId?: string | null;
  endereco?: string | null;
  horarioFuncionamento?: string | null;
  telefoneContato?: string | null;
}

export interface UpdateCompanyRequest {
  name: string;
  welcomeStepKey?: string | null;
  active?: boolean;
  erpEmpresaId?: string | null;
  evolutionApiKey?: string | null;
  channelType?: string;
  endereco?: string | null;
  horarioFuncionamento?: string | null;
  telefoneContato?: string | null;
}

export interface FlowTransitionRequest {
  trigger: string;
  nextStepKey: string;
  sortOrder: number;
}

export interface CreateStepRequest {
  stepKey: string;
  type: StepType;
  messageTemplate: string;
  inputType?: InputType | null;
  sessionDataKey?: string | null;
  defaultNextStepKey?: string | null;
  actionType?: ActionType | null;
  transitions?: FlowTransitionRequest[];
}

export interface UpdateStepRequest {
  type: StepType;
  messageTemplate: string;
  inputType?: InputType | null;
  sessionDataKey?: string | null;
  defaultNextStepKey?: string | null;
  actionType?: ActionType | null;
  transitions?: FlowTransitionRequest[];
}

export interface FlowStepImportItem {
  stepKey: string;
  type: StepType;
  messageTemplate: string;
  inputType?: InputType | null;
  sessionDataKey?: string | null;
  defaultNextStepKey?: string | null;
  actionType?: ActionType | null;
  transitions?: FlowTransitionRequest[];
}

export const companiesApi = {
  findByErpId: async (erpEmpresaId: string): Promise<Company | null> => {
    try {
      return await chatbotRequest<Company>(`/api/companies/by-erp/${erpEmpresaId}`);
    } catch (e) {
      if (e instanceof ChatbotApiError && e.status === 404) return null;
      throw e;
    }
  },

  createCompany: (body: CreateCompanyRequest) =>
    chatbotRequest<Company>('/api/companies', { method: 'POST', body: JSON.stringify(body) }),

  getCompany: (companyId: string) =>
    chatbotRequest<Company>(`/api/companies/${companyId}`),

  updateCompany: (companyId: string, body: UpdateCompanyRequest) =>
    chatbotRequest<Company>(`/api/companies/${companyId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  listSteps: (companyId: string) =>
    chatbotRequest<FlowStep[]>(`/api/companies/${companyId}/steps`),

  createStep: (companyId: string, body: CreateStepRequest) =>
    chatbotRequest<FlowStep>(`/api/companies/${companyId}/steps`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateStep: (companyId: string, stepId: string, body: UpdateStepRequest) =>
    chatbotRequest<FlowStep>(`/api/companies/${companyId}/steps/${stepId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  deleteStep: (companyId: string, stepId: string) =>
    chatbotRequest<void>(`/api/companies/${companyId}/steps/${stepId}`, {
      method: 'DELETE',
    }),

  exportSteps: (companyId: string) =>
    chatbotRequest<FlowStepImportItem[]>(`/api/companies/${companyId}/steps/export`),

  importSteps: (companyId: string, steps: FlowStepImportItem[]) =>
    chatbotRequest<FlowStep[]>(`/api/companies/${companyId}/steps/import`, {
      method: 'POST',
      body: JSON.stringify(steps),
    }),
};

export interface WebhookConfig {
  url: string;
  enabled: boolean;
  events: string[];
}

export interface SetWebhookRequest {
  url?: string;
  events?: string[];
}

export const EVOLUTION_EVENTS = [
  { key: 'MESSAGES_UPSERT',    label: 'Mensagem recebida' },
  { key: 'MESSAGES_UPDATE',    label: 'Atualização de mensagem (lida/entregue)' },
  { key: 'MESSAGES_DELETE',    label: 'Mensagem deletada' },
  { key: 'SEND_MESSAGE',       label: 'Mensagem enviada' },
  { key: 'QRCODE_UPDATED',     label: 'QR Code atualizado' },
  { key: 'CONNECTION_UPDATE',  label: 'Atualização de conexão' },
  { key: 'PRESENCE_UPDATE',    label: 'Status de presença (digitando...)' },
  { key: 'CALL',               label: 'Chamada recebida' },
] as const;

// ─── WhatsApp ─────────────────────────────────────────────────────────────────

export interface WhatsAppSettings {
  rejectCall: boolean;
  msgCall: string;
  groupsIgnore: boolean;
}

export interface WhatsAppProfile {
  name: string;
  status: string;
  pictureUrl?: string | null;
}

export interface CheckNumberResult {
  exists: boolean;
  number: string;
}

export interface WhatsAppPrivacy {
  readreceipts: string;
  profile: string;
  status: string;
  online: string;
  last: string;
  groupadd: string;
}

export interface WhatsAppChat {
  id: string;
  pushName?: string | null;
  phoneNumber: string;
}

export const whatsappApi = {
  status: (companyId: string) =>
    chatbotRequest<WhatsAppStatus>(`/api/whatsapp/status?companyId=${companyId}`),

  connect: (companyId: string) =>
    chatbotRequest<WhatsAppConnectResult>(`/api/whatsapp/connect?companyId=${companyId}`, { method: 'POST' }),

  qrcode: (companyId: string) =>
    chatbotRequest<WhatsAppConnectResult>(`/api/whatsapp/qrcode?companyId=${companyId}`),

  disconnect: (companyId: string) =>
    chatbotRequest<void>(`/api/whatsapp/disconnect?companyId=${companyId}`, { method: 'POST' }),

  getWebhook: (companyId: string) =>
    chatbotRequest<WebhookConfig>(`/api/whatsapp/webhook?companyId=${companyId}`),

  setWebhook: (companyId: string, body: SetWebhookRequest) =>
    chatbotRequest<WebhookConfig>(`/api/whatsapp/webhook?companyId=${companyId}`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  restart: (companyId: string) =>
    chatbotRequest<void>(`/api/whatsapp/restart?companyId=${companyId}`, { method: 'POST' }),

  deleteInstance: (companyId: string) =>
    chatbotRequest<void>(`/api/whatsapp/instance?companyId=${companyId}`, { method: 'DELETE' }),

  getSettings: (companyId: string) =>
    chatbotRequest<WhatsAppSettings>(`/api/whatsapp/settings?companyId=${companyId}`),

  setSettings: (companyId: string, body: Partial<WhatsAppSettings>) =>
    chatbotRequest<WhatsAppSettings>(`/api/whatsapp/settings?companyId=${companyId}`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  checkNumber: (companyId: string, phoneNumber: string) =>
    chatbotRequest<CheckNumberResult>('/api/whatsapp/check-number', {
      method: 'POST',
      body: JSON.stringify({ companyId, phoneNumber }),
    }),

  getProfile: (companyId: string) =>
    chatbotRequest<WhatsAppProfile>(`/api/whatsapp/profile?companyId=${companyId}`),

  updateProfile: (companyId: string, body: { name?: string; status?: string; pictureBase64?: string }) =>
    chatbotRequest<WhatsAppProfile>(`/api/whatsapp/profile?companyId=${companyId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  chats: (companyId: string, query?: string) =>
    chatbotRequest<WhatsAppChat[]>(
      `/api/whatsapp/chats?companyId=${companyId}${query ? `&q=${encodeURIComponent(query)}` : ''}`,
    ),

  enviarMensagemProativa: (companyId: string, phoneNumber: string, texto: string) =>
    chatbotRequest<void>('/api/whatsapp/mensagem', {
      method: 'POST',
      body: JSON.stringify({ companyId, phoneNumber, texto }),
    }),

  getPrivacy: (companyId: string) =>
    chatbotRequest<WhatsAppPrivacy>(`/api/whatsapp/privacy?companyId=${companyId}`),

  setPrivacy: (companyId: string, body: Partial<WhatsAppPrivacy>) =>
    chatbotRequest<WhatsAppPrivacy>(`/api/whatsapp/privacy?companyId=${companyId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
};
