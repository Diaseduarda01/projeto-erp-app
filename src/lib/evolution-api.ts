/**
 * Evolution API - Cliente para integração com WhatsApp
 * 
 * Este serviço conecta diretamente com a Evolution API para:
 * - Gerenciar instâncias WhatsApp
 * - Gerar QR Code para conexão
 * - Enviar e receber mensagens
 * - Buscar contatos e conversas
 */

// Configuração da Evolution API
const EVOLUTION_API_URL = import.meta.env.VITE_EVOLUTION_API_URL || 'http://localhost:8081';
const EVOLUTION_API_KEY = import.meta.env.VITE_EVOLUTION_API_KEY || 'SuaChaveSecreta123';
const EVOLUTION_INSTANCE_NAME = import.meta.env.VITE_EVOLUTION_INSTANCE_NAME || 'musa spa';

// Helper para encodar o nome da instância na URL
const encodeInstanceName = (name: string = EVOLUTION_INSTANCE_NAME): string => 
  encodeURIComponent(name);

// ============================================================================
// TIPOS
// ============================================================================

export interface EvolutionInstance {
  instanceName: string;
  instanceId?: string;
  status: string;
  serverUrl?: string;
  apikey?: string;
  owner?: string;
  profileName?: string;
  profilePicUrl?: string;
  integration?: string;
  number?: string;
  disconnectionObject?: unknown;
  disconnectionAt?: string;
}

export interface ConnectionState {
  instance: {
    instanceName: string;
    state: 'open' | 'close' | 'connecting';
  };
}

export interface QrCodeResponse {
  pairingCode?: string;
  code?: string;
  base64?: string;
  count?: number;
}

export interface EvolutionContact {
  id: string;
  pushName: string;
  profilePictureUrl?: string;
  owner?: string;
  remoteJid?: string;
}

export interface EvolutionMessage {
  key: {
    remoteJid: string;
    fromMe: boolean;
    id: string;
  };
  pushName?: string;
  message?: {
    conversation?: string;
    extendedTextMessage?: {
      text: string;
    };
    imageMessage?: {
      caption?: string;
      url?: string;
    };
    documentMessage?: {
      fileName?: string;
      url?: string;
    };
    audioMessage?: {
      url?: string;
    };
  };
  messageType?: string;
  messageTimestamp?: number;
  owner?: string;
  source?: string;
  status?: 'PENDING' | 'SENT' | 'DELIVERY_ACK' | 'READ' | 'PLAYED' | 'ERROR';
}

export interface EvolutionChat {
  id: string;
  remoteJid: string;
  pushName?: string;
  profilePicUrl?: string;
  unreadCount?: number;
  lastMsgTimestamp?: number;
  owner?: string;
}

export interface SendTextPayload {
  number: string;
  text: string;
  delay?: number;
}

export interface SendMessageResponse {
  key: {
    remoteJid: string;
    fromMe: boolean;
    id: string;
  };
  message: {
    conversation?: string;
    extendedTextMessage?: {
      text: string;
    };
  };
  messageTimestamp: number;
  status: string;
}

// ============================================================================
// CLIENTE HTTP
// ============================================================================

class EvolutionApiError extends Error {
  constructor(public status: number, message: string, public data?: unknown) {
    super(message);
    this.name = 'EvolutionApiError';
  }
}

async function evolutionFetch<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'apikey': EVOLUTION_API_KEY,
    ...options?.headers,
  };

  const url = `${EVOLUTION_API_URL}${endpoint}`;
  console.log(`[Evolution API] ${options?.method || 'GET'} ${url}`);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const text = await response.text();
    let data: T;

    try {
      data = text ? JSON.parse(text) : ({} as T);
    } catch {
      data = text as unknown as T;
    }

    if (!response.ok) {
      console.error(`[Evolution API] Error ${response.status}:`, data);
      throw new EvolutionApiError(
        response.status,
        typeof data === 'object' && data !== null && 'message' in data
          ? String((data as { message: string }).message)
          : `HTTP error! status: ${response.status}`,
        data
      );
    }

    return data;
  } catch (error) {
    if (error instanceof EvolutionApiError) throw error;
    console.error('[Evolution API] Network error:', error);
    throw new EvolutionApiError(0, 'Network error: Unable to connect to Evolution API');
  }
}

// ============================================================================
// INSTANCE API - Gerenciamento de Instâncias
// ============================================================================

export const instanceApi = {
  /**
   * Cria uma nova instância do WhatsApp
   */
  create: (instanceName: string = EVOLUTION_INSTANCE_NAME) =>
    evolutionFetch<EvolutionInstance>('/instance/create', {
      method: 'POST',
      body: JSON.stringify({
        instanceName,
        integration: 'WHATSAPP-BAILEYS',
        qrcode: true,
      }),
    }),

  /**
   * Lista todas as instâncias
   */
  fetchAll: () =>
    evolutionFetch<EvolutionInstance[]>('/instance/fetchInstances'),

  /**
   * Conecta e obtém QR Code para escanear
   */
  connect: (instanceName: string = EVOLUTION_INSTANCE_NAME) =>
    evolutionFetch<QrCodeResponse>(`/instance/connect/${encodeInstanceName(instanceName)}`),

  /**
   * Verifica o estado da conexão
   */
  connectionState: (instanceName: string = EVOLUTION_INSTANCE_NAME) =>
    evolutionFetch<ConnectionState>(`/instance/connectionState/${encodeInstanceName(instanceName)}`),

  /**
   * Reinicia a instância
   */
  restart: (instanceName: string = EVOLUTION_INSTANCE_NAME) =>
    evolutionFetch<{ status: string }>(`/instance/restart/${encodeInstanceName(instanceName)}`, {
      method: 'POST',
    }),

  /**
   * Desconecta a instância (logout)
   */
  logout: (instanceName: string = EVOLUTION_INSTANCE_NAME) =>
    evolutionFetch<{ status: string }>(`/instance/logout/${encodeInstanceName(instanceName)}`, {
      method: 'DELETE',
    }),

  /**
   * Deleta a instância
   */
  delete: (instanceName: string = EVOLUTION_INSTANCE_NAME) =>
    evolutionFetch<{ status: string }>(`/instance/delete/${encodeInstanceName(instanceName)}`, {
      method: 'DELETE',
    }),
};

// ============================================================================
// CHAT API - Contatos e Mensagens
// ============================================================================

export const chatApi = {
  /**
   * Busca contatos da instância
   */
  findContacts: (
    instanceName: string = EVOLUTION_INSTANCE_NAME,
    where?: { pushName?: string; id?: string }
  ) =>
    evolutionFetch<EvolutionContact[]>(`/chat/findContacts/${encodeInstanceName(instanceName)}`, {
      method: 'POST',
      body: JSON.stringify({ where: where || {} }),
    }),

  /**
   * Busca chats/conversas
   */
  findChats: (instanceName: string = EVOLUTION_INSTANCE_NAME) =>
    evolutionFetch<EvolutionChat[]>(`/chat/findChats/${encodeInstanceName(instanceName)}`, {
      method: 'POST',
      body: JSON.stringify({ where: {} }),
    }),

  /**
   * Busca mensagens de uma conversa
   */
  findMessages: (
    instanceName: string = EVOLUTION_INSTANCE_NAME,
    remoteJid: string,
    limit: number = 50
  ) =>
    evolutionFetch<EvolutionMessage[]>(`/chat/findMessages/${encodeInstanceName(instanceName)}`, {
      method: 'POST',
      body: JSON.stringify({
        where: {
          key: {
            remoteJid,
          },
        },
        limit,
      }),
    }),

  /**
   * Marca mensagem como lida
   */
  markAsRead: (
    instanceName: string = EVOLUTION_INSTANCE_NAME,
    remoteJid: string,
    messageId: string
  ) =>
    evolutionFetch(`/chat/markMessageAsRead/${encodeInstanceName(instanceName)}`, {
      method: 'POST',
      body: JSON.stringify({
        readMessages: [
          {
            remoteJid,
            id: messageId,
          },
        ],
      }),
    }),

  /**
   * Busca foto de perfil de um contato
   */
  fetchProfilePicture: (
    instanceName: string = EVOLUTION_INSTANCE_NAME,
    number: string
  ) =>
    evolutionFetch<{ profilePictureUrl?: string }>(
      `/chat/fetchProfilePictureUrl/${encodeInstanceName(instanceName)}`,
      {
        method: 'POST',
        body: JSON.stringify({ number }),
      }
    ),
};

// ============================================================================
// MESSAGE API - Envio de Mensagens
// ============================================================================

export const messageApi = {
  /**
   * Envia mensagem de texto
   */
  sendText: (
    instanceName: string = EVOLUTION_INSTANCE_NAME,
    payload: SendTextPayload
  ) =>
    evolutionFetch<SendMessageResponse>(`/message/sendText/${encodeInstanceName(instanceName)}`, {
      method: 'POST',
      body: JSON.stringify({
        number: payload.number,
        text: payload.text,
        delay: payload.delay || 1000,
      }),
    }),

  /**
   * Envia mídia (imagem, documento, etc)
   */
  sendMedia: (
    instanceName: string = EVOLUTION_INSTANCE_NAME,
    payload: {
      number: string;
      mediatype: 'image' | 'video' | 'audio' | 'document';
      media: string; // URL ou base64
      caption?: string;
      fileName?: string;
    }
  ) =>
    evolutionFetch<SendMessageResponse>(`/message/sendMedia/${encodeInstanceName(instanceName)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  /**
   * Envia áudio
   */
  sendAudio: (
    instanceName: string = EVOLUTION_INSTANCE_NAME,
    payload: {
      number: string;
      audio: string; // URL ou base64
    }
  ) =>
    evolutionFetch<SendMessageResponse>(`/message/sendWhatsAppAudio/${encodeInstanceName(instanceName)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Formata número de telefone para o formato do WhatsApp
 * Ex: 5511999999999 -> 5511999999999@s.whatsapp.net
 */
export function formatPhoneToJid(phone: string): string {
  // Remove caracteres não numéricos
  const cleaned = phone.replace(/\D/g, '');
  return `${cleaned}@s.whatsapp.net`;
}

/**
 * Extrai número de telefone do JID
 * Ex: 5511999999999@s.whatsapp.net -> 5511999999999
 */
export function extractPhoneFromJid(jid: string): string {
  return jid.replace('@s.whatsapp.net', '').replace('@g.us', '');
}

/**
 * Formata número de telefone para exibição
 * Ex: 5511999999999 -> +55 11 99999-9999
 */
export function formatPhoneDisplay(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 13) {
    return `+${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(4, 9)}-${cleaned.slice(9)}`;
  }
  if (cleaned.length === 12) {
    return `+${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(4, 8)}-${cleaned.slice(8)}`;
  }
  return phone;
}

/**
 * Extrai o conteúdo da mensagem de qualquer tipo
 */
export function extractMessageContent(message: EvolutionMessage): string {
  const msg = message.message;
  if (!msg) return '';

  if (msg.conversation) return msg.conversation;
  if (msg.extendedTextMessage?.text) return msg.extendedTextMessage.text;
  if (msg.imageMessage?.caption) return `📷 ${msg.imageMessage.caption}`;
  if (msg.imageMessage) return '📷 Imagem';
  if (msg.documentMessage?.fileName) return `📄 ${msg.documentMessage.fileName}`;
  if (msg.documentMessage) return '📄 Documento';
  if (msg.audioMessage) return '🎵 Áudio';

  return '[Mensagem]';
}

/**
 * Converte status da Evolution API para status do chat
 */
export function convertMessageStatus(
  status?: EvolutionMessage['status']
): 'pending' | 'sent' | 'delivered' | 'read' | 'failed' {
  switch (status) {
    case 'PENDING':
      return 'pending';
    case 'SENT':
      return 'sent';
    case 'DELIVERY_ACK':
      return 'delivered';
    case 'READ':
    case 'PLAYED':
      return 'read';
    case 'ERROR':
      return 'failed';
    default:
      return 'sent';
  }
}

// ============================================================================
// SERVIÇO DE ALTO NÍVEL
// ============================================================================

export const evolutionService = {
  instanceName: EVOLUTION_INSTANCE_NAME,

  /**
   * Inicializa ou conecta a instância
   */
  async initialize(): Promise<{
    connected: boolean;
    qrCode?: string;
    pairingCode?: string;
  }> {
    try {
      // Primeiro verifica se a instância já existe
      const instances = await instanceApi.fetchAll();
      const existing = instances.find(
        (i) => i.instanceName === EVOLUTION_INSTANCE_NAME
      );

      if (!existing) {
        // Cria nova instância
        await instanceApi.create(EVOLUTION_INSTANCE_NAME);
      }

      // Verifica estado da conexão
      const state = await instanceApi.connectionState(EVOLUTION_INSTANCE_NAME);

      if (state.instance.state === 'open') {
        return { connected: true };
      }

      // Se não está conectado, gera QR Code
      const qr = await instanceApi.connect(EVOLUTION_INSTANCE_NAME);

      return {
        connected: false,
        qrCode: qr.base64,
        pairingCode: qr.pairingCode,
      };
    } catch (error) {
      console.error('[Evolution] Initialize error:', error);
      throw error;
    }
  },

  /**
   * Verifica se está conectado
   */
  async checkConnection(): Promise<{
    connected: boolean;
    phoneNumber?: string;
    profileName?: string;
    profilePic?: string;
  }> {
    try {
      const state = await instanceApi.connectionState(EVOLUTION_INSTANCE_NAME);
      const instances = await instanceApi.fetchAll();
      const instance = instances.find(
        (i) => i.instanceName === EVOLUTION_INSTANCE_NAME
      );

      return {
        connected: state.instance.state === 'open',
        phoneNumber: instance?.number,
        profileName: instance?.profileName,
        profilePic: instance?.profilePicUrl,
      };
    } catch {
      return { connected: false };
    }
  },

  /**
   * Busca todas as conversas com última mensagem
   */
  async getChats(): Promise<
    Array<{
      id: string;
      remoteJid: string;
      name: string;
      phone: string;
      photo?: string;
      lastMessage?: string;
      lastMessageTime?: number;
      unreadCount: number;
      isGroup: boolean;
    }>
  > {
    try {
      const [chats, contacts] = await Promise.all([
        chatApi.findChats(EVOLUTION_INSTANCE_NAME),
        chatApi.findContacts(EVOLUTION_INSTANCE_NAME),
      ]);

      // Cria mapa de contatos para lookup rápido
      const contactMap = new Map<string, EvolutionContact>();
      contacts.forEach((c) => {
        if (c.id) contactMap.set(c.id, c);
        if (c.remoteJid) contactMap.set(c.remoteJid, c);
      });

      // Usa Set para evitar duplicatas
      const seenJids = new Set<string>();
      
      return chats
        .filter((chat) => {
          // Filtra grupos por enquanto
          if (chat.remoteJid.endsWith('@g.us')) return false;
          // Filtra status
          if (chat.remoteJid === 'status@broadcast') return false;
          // Evita duplicatas
          if (seenJids.has(chat.remoteJid)) return false;
          seenJids.add(chat.remoteJid);
          return true;
        })
        .map((chat) => {
          const contact = contactMap.get(chat.remoteJid);
          const phone = extractPhoneFromJid(chat.remoteJid);

          return {
            // Usa remoteJid como ID para consistência
            id: chat.remoteJid,
            remoteJid: chat.remoteJid,
            name: contact?.pushName || chat.pushName || formatPhoneDisplay(phone),
            phone,
            photo: contact?.profilePictureUrl || chat.profilePicUrl,
            lastMessageTime: chat.lastMsgTimestamp,
            unreadCount: chat.unreadCount || 0,
            isGroup: false,
          };
        })
        .sort((a, b) => (b.lastMessageTime || 0) - (a.lastMessageTime || 0));
    } catch (error) {
      console.error('[Evolution] getChats error:', error);
      return [];
    }
  },

  /**
   * Busca mensagens de uma conversa
   */
  async getMessages(
    remoteJid: string,
    limit: number = 50
  ): Promise<
    Array<{
      id: string;
      content: string;
      type: 'text' | 'image' | 'document' | 'audio' | 'video';
      timestamp: string;
      status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
      isFromMe: boolean;
    }>
  > {
    try {
      const messages = await chatApi.findMessages(
        EVOLUTION_INSTANCE_NAME,
        remoteJid,
        limit
      );

      return messages
        .map((msg) => ({
          id: msg.key.id,
          content: extractMessageContent(msg),
          type: getMessageType(msg),
          timestamp: msg.messageTimestamp
            ? new Date(msg.messageTimestamp * 1000).toISOString()
            : new Date().toISOString(),
          status: convertMessageStatus(msg.status),
          isFromMe: msg.key.fromMe,
        }))
        .sort(
          (a, b) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
    } catch (error) {
      console.error('[Evolution] getMessages error:', error);
      return [];
    }
  },

  /**
   * Envia mensagem de texto
   */
  async sendMessage(
    phone: string,
    text: string
  ): Promise<{ success: boolean; messageId?: string }> {
    try {
      // Formata o número se necessário
      const number = phone.includes('@') ? extractPhoneFromJid(phone) : phone;

      const response = await messageApi.sendText(EVOLUTION_INSTANCE_NAME, {
        number,
        text,
      });

      return {
        success: true,
        messageId: response.key.id,
      };
    } catch (error) {
      console.error('[Evolution] sendMessage error:', error);
      return { success: false };
    }
  },
};

// Helper para determinar tipo de mensagem
function getMessageType(
  msg: EvolutionMessage
): 'text' | 'image' | 'document' | 'audio' | 'video' {
  const m = msg.message;
  if (!m) return 'text';
  if (m.imageMessage) return 'image';
  if (m.documentMessage) return 'document';
  if (m.audioMessage) return 'audio';
  return 'text';
}

export default evolutionService;
