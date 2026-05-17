import { apiClient } from './api-client';

// ============================================================================
// TIPOS
// ============================================================================

export interface LoginResponse {
  accessToken: string;
  refreshToken: string | null;
  funcionario: { id: string; nome: string; email: string };
  empresaAtual?: { id: string; nome: string; papel: string };
  empresas?: { id: string; nome: string; papel: string }[];
  superAdmin?: boolean;
}

export interface Cliente {
  id: string;
  nome: string;
  telefone: string;
  email: string;
  empresaId: string;
  createdAt: string;
}

export interface Servico {
  id: string;
  nome: string;
  descricao?: string;
  duracao: number;
  preco: number;
  empresaId: string;
}

export interface Sala {
  id: string;
  nome: string;
  descricao?: string;
  empresaId: string;
}

export interface Funcionario {
  id: string;
  nome: string;
  email: string;
  createdAt?: string;
  papel?: string;
}

export interface FuncionarioServico {
  funcionarioId: string;
  servicoId: string;
  servico: Servico;
}

export interface FuncionarioEmpresaItem {
  funcionario: Funcionario;
  papel: string;
}

export type PedidoStatus = 'ABERTO' | 'AGENDADO' | 'CONCLUIDO' | 'CANCELADO';
export type AgendamentoStatus = 'AGENDADO' | 'CONCLUIDO' | 'CANCELADO';

export interface Pedido {
  id: string;
  clienteId: string;
  empresaId: string;
  status: PedidoStatus;
  createdAt: string;
  cliente?: Cliente;
  servicos?: { servico: Servico }[];
  agendamento?: Agendamento;
}

export interface Agendamento {
  id: string;
  pedidoId: string;
  funcionarioId: string;
  salaId: string;
  empresaId: string;
  data: string;
  horaInicio: string;
  horaFim: string;
  status: AgendamentoStatus;
  pedido?: { cliente: Cliente; servicos: { servico: Servico }[] };
  funcionario?: { id: string; nome: string };
  sala?: Sala;
}

export interface Empresa {
  id: string;
  nome: string;
  slug: string;
  plano: string;
  ativo: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// ============================================================================
// AUTH
// ============================================================================

export const authApi = {
  login: (email: string, senha: string) =>
    apiClient.post<LoginResponse>('/auth/login', { email, senha }),

  logout: (refreshToken: string) =>
    apiClient.post('/auth/logout', { refreshToken }),

  recuperarSenha: (email: string) =>
    apiClient.post('/auth/recuperar-senha', { email }),

  redefinirSenha: (token: string, novaSenha: string) =>
    apiClient.post('/auth/redefinir-senha', { token, novaSenha }),

  trocarEmpresa: (empresaId: string) =>
    apiClient.post<{ accessToken: string; refreshToken: string; empresaAtual: { id: string; nome: string; papel: string } }>(
      '/auth/trocar-empresa',
      { empresaId },
    ),

  verificarEmail: (token: string) =>
    apiClient.post('/auth/verificar-email', { token }),

  aceitarConvite: (token: string, senha: string, nome?: string) =>
    apiClient.post<{ empresaNome: string }>('/auth/aceitar-convite', { token, senha, nome }),

  impersonar: (empresaId: string) =>
    apiClient.post<{ accessToken: string; empresaAtual: { id: string; nome: string; papel: string } }>(
      `/auth/impersonar/${empresaId}`,
    ),
};

// ============================================================================
// CLIENTES
// ============================================================================

export const clientesApi = {
  list: (params?: { page?: number; limit?: number }) =>
    apiClient.get<PaginatedResponse<Cliente>>('/clientes', params),

  get: (id: string) =>
    apiClient.get<Cliente>(`/clientes/${id}`),

  create: (data: { nome: string; telefone: string; email: string }) =>
    apiClient.post<Cliente>('/clientes', data),

  update: (id: string, data: Partial<{ nome: string; telefone: string; email: string }>) =>
    apiClient.put<Cliente>(`/clientes/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/clientes/${id}`),
};

// ============================================================================
// SERVIÇOS
// ============================================================================

export const servicosApi = {
  list: (params?: { page?: number; limit?: number }) =>
    apiClient.get<PaginatedResponse<Servico>>('/servicos', params),

  get: (id: string) =>
    apiClient.get<Servico>(`/servicos/${id}`),

  create: (data: { nome: string; descricao?: string; duracao: number; preco: number }) =>
    apiClient.post<Servico>('/servicos', data),

  update: (id: string, data: Partial<{ nome: string; descricao?: string; duracao: number; preco: number }>) =>
    apiClient.put<Servico>(`/servicos/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/servicos/${id}`),
};

// ============================================================================
// SALAS
// ============================================================================

export const salasApi = {
  list: (params?: { page?: number; limit?: number }) =>
    apiClient.get<PaginatedResponse<Sala>>('/salas', params),

  create: (data: { nome: string; descricao?: string }) =>
    apiClient.post<Sala>('/salas', data),

  update: (id: string, data: Partial<{ nome: string; descricao?: string }>) =>
    apiClient.put<Sala>(`/salas/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/salas/${id}`),
};

// ============================================================================
// FUNCIONÁRIOS
// ============================================================================

export const funcionariosApi = {
  list: (params?: { page?: number; limit?: number }) =>
    apiClient.get<PaginatedResponse<Funcionario>>('/funcionarios', params),

  get: (id: string) =>
    apiClient.get<Funcionario>(`/funcionarios/${id}`),

  create: (data: { nome: string; email: string; senha: string; papel?: string }) =>
    apiClient.post<Funcionario>('/funcionarios', data),

  update: (id: string, data: Partial<{ nome: string; email: string; senha: string }>) =>
    apiClient.put<Funcionario>(`/funcionarios/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/funcionarios/${id}`),

  listServicos: (id: string) =>
    apiClient.get<FuncionarioServico[]>(`/funcionarios/${id}/servicos`),

  addServicos: (id: string, servicoIds: string[]) =>
    apiClient.post<FuncionarioServico[]>(`/funcionarios/${id}/servicos`, { servicoIds }),

  removeServico: (id: string, servicoId: string) =>
    apiClient.delete(`/funcionarios/${id}/servicos/${servicoId}`),
};

// ============================================================================
// PEDIDOS
// ============================================================================

export const pedidosApi = {
  create: (data: { clienteId: string; servicoIds: string[] }) =>
    apiClient.post<Pedido>('/pedidos', data),
};

// ============================================================================
// AGENDAMENTOS
// ============================================================================

export const agendamentosApi = {
  list: (params?: { data?: string; page?: number; limit?: number }) =>
    apiClient.get<PaginatedResponse<Agendamento>>('/agendamentos', params),

  create: (data: { pedidoId: string; funcionarioId: string; salaId: string; data: string; horaInicio: string }) =>
    apiClient.post<Agendamento>('/agendamentos', data),

  cancelar: (id: string) =>
    apiClient.patch<Agendamento>(`/agendamentos/${id}/cancelar`),

  concluir: (id: string) =>
    apiClient.patch<Agendamento>(`/agendamentos/${id}/concluir`),
};

// ============================================================================
// EMPRESA
// ============================================================================

export const empresaApi = {
  minha: () =>
    apiClient.get<Empresa>('/empresas/minha'),

  funcionarios: () =>
    apiClient.get<FuncionarioEmpresaItem[]>('/empresas/minha/funcionarios'),

  convidarFuncionario: (data: { email: string; papel: string; nome?: string }) =>
    apiClient.post('/empresas/minha/convidar-funcionario', data),

  checkSlug: (slug: string) =>
    apiClient.get<{ disponivel: boolean }>('/empresas/check-slug', { slug }),

  registrar: (data: { nome: string; slug: string; adminNome: string; adminEmail: string; adminSenha: string }) =>
    apiClient.post<{ empresa: { id: string; nome: string; slug: string } }>('/empresas/registrar', data),
};

export const platformAdminApi = {
  listEmpresas: () =>
    apiClient.get<(Empresa & { _count: { funcionarios: number; clientes: number; agendamentos: number } })[]>(
      '/platform-admin/empresas',
    ),

  toggleAtivo: (id: string, ativo: boolean) =>
    apiClient.patch<Empresa>(`/platform-admin/empresas/${id}/status`, { ativo }),
};
