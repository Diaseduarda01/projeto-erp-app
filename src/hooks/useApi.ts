import { useState, useEffect, useCallback } from 'react';
import {
  clientesApi, servicosApi, salasApi, funcionariosApi,
  pedidosApi, agendamentosApi, empresaApi, listaEsperaApi,
  type Cliente, type Servico, type Sala, type Funcionario,
  type FuncionarioServico, type Pedido, type Agendamento,
  type Empresa, type FuncionarioEmpresaItem,
  type HorarioTrabalho, type BloqueioAgenda, type DisponibilidadeResponse,
  type HorarioFuncionamento, type PoliticaCancelamento,
  type ListaEspera, type Aniversariante,
} from '@/lib/api';

// ============================================================================
// CLIENTES
// ============================================================================

const PAGE_SIZE = 20;

export function useClientes(pageInicial = 1) {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(pageInicial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async (p = page, limit = PAGE_SIZE) => {
    setLoading(true);
    try {
      const res = await clientesApi.list({ page: p, limit });
      setClientes(res.data);
      setTotal(res.total);
      setPage(p);
      setError(null);
    } catch {
      setError('Erro ao carregar clientes');
    } finally {
      setLoading(false);
    }
  }, [page]);

  const create = useCallback(async (data: { nome: string; telefone: string; email: string }) => {
    const novo = await clientesApi.create(data);
    setClientes((prev) => [novo, ...prev]);
    setTotal((t) => t + 1);
    return novo;
  }, []);

  const update = useCallback(async (id: string, data: Partial<{ nome: string; telefone: string; email: string }>) => {
    const atualizado = await clientesApi.update(id, data);
    setClientes((prev) => prev.map((c) => (c.id === id ? atualizado : c)));
    return atualizado;
  }, []);

  const remove = useCallback(async (id: string) => {
    await clientesApi.delete(id);
    setClientes((prev) => prev.filter((c) => c.id !== id));
    setTotal((t) => t - 1);
  }, []);

  useEffect(() => { fetchAll(page); }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return {
    clientes, total, page, totalPages, loading, error,
    refetch: fetchAll,
    goToPage: (p: number) => fetchAll(p),
    create, update, remove,
  };
}

// ============================================================================
// SERVIÇOS
// ============================================================================

export function useServicos() {
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async (page = 1, limit = 100) => {
    setLoading(true);
    try {
      const res = await servicosApi.list({ page, limit });
      setServicos(res.data);
      setTotal(res.total);
      setError(null);
    } catch {
      setError('Erro ao carregar serviços');
    } finally {
      setLoading(false);
    }
  }, []);

  const create = useCallback(async (data: { nome: string; descricao?: string; duracao: number; preco: number }) => {
    const novo = await servicosApi.create(data);
    setServicos((prev) => [novo, ...prev]);
    setTotal((t) => t + 1);
    return novo;
  }, []);

  const update = useCallback(async (id: string, data: Partial<{ nome: string; descricao?: string; duracao: number; preco: number }>) => {
    const atualizado = await servicosApi.update(id, data);
    setServicos((prev) => prev.map((s) => (s.id === id ? atualizado : s)));
    return atualizado;
  }, []);

  const remove = useCallback(async (id: string) => {
    await servicosApi.delete(id);
    setServicos((prev) => prev.filter((s) => s.id !== id));
    setTotal((t) => t - 1);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  return { servicos, total, loading, error, refetch: fetchAll, create, update, remove };
}

// ============================================================================
// SALAS
// ============================================================================

export function useSalas() {
  const [salas, setSalas] = useState<Sala[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await salasApi.list({ limit: 100 });
      setSalas(res.data);
      setTotal(res.total);
      setError(null);
    } catch {
      setError('Erro ao carregar salas');
    } finally {
      setLoading(false);
    }
  }, []);

  const create = useCallback(async (data: { nome: string; descricao?: string }) => {
    const nova = await salasApi.create(data);
    setSalas((prev) => [...prev, nova]);
    setTotal((t) => t + 1);
    return nova;
  }, []);

  const update = useCallback(async (id: string, data: Partial<{ nome: string; descricao?: string }>) => {
    const atualizada = await salasApi.update(id, data);
    setSalas((prev) => prev.map((s) => (s.id === id ? atualizada : s)));
    return atualizada;
  }, []);

  const remove = useCallback(async (id: string) => {
    await salasApi.delete(id);
    setSalas((prev) => prev.filter((s) => s.id !== id));
    setTotal((t) => t - 1);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  return { salas, total, loading, error, refetch: fetchAll, create, update, remove };
}

// ============================================================================
// FUNCIONÁRIOS
// ============================================================================

export function useFuncionarios(pageInicial = 1) {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(pageInicial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async (p = page, limit = PAGE_SIZE) => {
    setLoading(true);
    try {
      const res = await funcionariosApi.list({ page: p, limit });
      setFuncionarios(res.data);
      setTotal(res.total);
      setPage(p);
      setError(null);
    } catch {
      setError('Erro ao carregar funcionários');
    } finally {
      setLoading(false);
    }
  }, [page]);

  const create = useCallback(async (data: { nome: string; email: string; senha: string; papel?: string }) => {
    const novo = await funcionariosApi.create(data);
    setFuncionarios((prev) => [...prev, novo]);
    setTotal((t) => t + 1);
    return novo;
  }, []);

  const update = useCallback(async (id: string, data: Partial<{ nome: string; email: string; senha: string }>) => {
    const atualizado = await funcionariosApi.update(id, data);
    setFuncionarios((prev) => prev.map((f) => (f.id === id ? { ...f, ...atualizado } : f)));
    return atualizado;
  }, []);

  const remove = useCallback(async (id: string) => {
    await funcionariosApi.delete(id);
    setFuncionarios((prev) => prev.filter((f) => f.id !== id));
    setTotal((t) => t - 1);
  }, []);

  useEffect(() => { fetchAll(page); }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return {
    funcionarios, total, page, totalPages, loading, error,
    refetch: fetchAll,
    goToPage: (p: number) => fetchAll(p),
    create, update, remove,
  };
}

export function useFuncionarioServicos(funcionarioId: string | null) {
  const [servicos, setServicos] = useState<FuncionarioServico[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchServicos = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const data = await funcionariosApi.listServicos(id);
      setServicos(data);
    } catch {
      setServicos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const addServicos = useCallback(async (id: string, servicoIds: string[]) => {
    const result = await funcionariosApi.addServicos(id, servicoIds);
    setServicos(result);
    return result;
  }, []);

  const removeServico = useCallback(async (id: string, servicoId: string) => {
    await funcionariosApi.removeServico(id, servicoId);
    setServicos((prev) => prev.filter((s) => s.servicoId !== servicoId));
  }, []);

  useEffect(() => {
    if (funcionarioId) fetchServicos(funcionarioId);
    else setServicos([]);
  }, [funcionarioId, fetchServicos]);

  return { servicos, loading, refetch: fetchServicos, addServicos, removeServico };
}

// ============================================================================
// AGENDAMENTOS
// ============================================================================

export function useAgendamentos(dataFiltro?: string) {
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async (data?: string) => {
    setLoading(true);
    try {
      const res = await agendamentosApi.list({ data, limit: 200 });
      setAgendamentos(res.data);
      setTotal(res.total);
      setError(null);
    } catch {
      setError('Erro ao carregar agendamentos');
    } finally {
      setLoading(false);
    }
  }, []);

  const criar = useCallback(async (data: {
    clienteId: string;
    servicoIds: string[];
    funcionarioId: string;
    salaId: string;
    data: string;
    horaInicio: string;
  }) => {
    const { clienteId, servicoIds, funcionarioId, salaId, data: dataAgend, horaInicio } = data;
    const pedido = await pedidosApi.create({ clienteId, servicoIds });
    const agendamento = await agendamentosApi.create({
      pedidoId: pedido.id,
      funcionarioId,
      salaId,
      data: dataAgend,
      horaInicio,
    });
    setAgendamentos((prev) => [...prev, agendamento]);
    setTotal((t) => t + 1);
    return agendamento;
  }, []);

  const cancelar = useCallback(async (id: string) => {
    const atualizado = await agendamentosApi.cancelar(id);
    setAgendamentos((prev) => prev.map((a) => (a.id === id ? atualizado : a)));
    return atualizado;
  }, []);

  const concluir = useCallback(async (id: string) => {
    const atualizado = await agendamentosApi.concluir(id);
    setAgendamentos((prev) => prev.map((a) => (a.id === id ? atualizado : a)));
    return atualizado;
  }, []);

  const reagendar = useCallback(async (id: string, data: { data: string; horaInicio: string; salaId?: string; motivoReagendamento?: string }) => {
    const atualizado = await agendamentosApi.reagendar(id, data);
    setAgendamentos((prev) => prev.map((a) => (a.id === id ? atualizado : a)));
    return atualizado;
  }, []);

  useEffect(() => { fetchAll(dataFiltro); }, [fetchAll, dataFiltro]);

  return { agendamentos, total, loading, error, refetch: fetchAll, criar, cancelar, concluir, reagendar };
}

// ============================================================================
// EMPRESA
// ============================================================================

export function useEmpresa() {
  const [empresa, setEmpresa] = useState<Empresa | null>(null);
  const [funcionarios, setFuncionarios] = useState<FuncionarioEmpresaItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEmpresa = useCallback(async () => {
    setLoading(true);
    try {
      const [emp, funcs] = await Promise.all([
        empresaApi.minha(),
        empresaApi.funcionarios(),
      ]);
      setEmpresa(emp);
      setFuncionarios(funcs);
    } catch {
      // silencia — sem empresa criada ainda
    } finally {
      setLoading(false);
    }
  }, []);

  const convidar = useCallback(async (data: { email: string; papel: string }) => {
    await empresaApi.convidarFuncionario(data);
    await fetchEmpresa();
  }, [fetchEmpresa]);

  useEffect(() => { fetchEmpresa(); }, [fetchEmpresa]);

  return { empresa, funcionarios, loading, refetch: fetchEmpresa, convidar };
}

// ============================================================================
// HORÁRIOS DE TRABALHO DO FUNCIONÁRIO
// ============================================================================

export function useFuncionarioHorariosTrabalho(funcionarioId: string | null) {
  const [horarios, setHorarios] = useState<HorarioTrabalho[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHorarios = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const data = await funcionariosApi.listHorariosTrabalho(id);
      setHorarios(data);
    } catch {
      setHorarios([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const upsert = useCallback(async (id: string, diaSemana: number, data: { horaInicio: string; horaFim: string }) => {
    const result = await funcionariosApi.upsertHorarioTrabalho(id, diaSemana, data);
    setHorarios((prev) => {
      const idx = prev.findIndex((h) => h.diaSemana === diaSemana);
      return idx >= 0 ? prev.map((h, i) => (i === idx ? result : h)) : [...prev, result];
    });
    return result;
  }, []);

  const remove = useCallback(async (id: string, diaSemana: number) => {
    await funcionariosApi.removeHorarioTrabalho(id, diaSemana);
    setHorarios((prev) => prev.filter((h) => h.diaSemana !== diaSemana));
  }, []);

  useEffect(() => {
    if (funcionarioId) fetchHorarios(funcionarioId);
    else setHorarios([]);
  }, [funcionarioId, fetchHorarios]);

  return { horarios, loading, refetch: fetchHorarios, upsert, remove };
}

// ============================================================================
// BLOQUEIOS DE AGENDA DO FUNCIONÁRIO
// ============================================================================

export function useFuncionarioBloqueios(funcionarioId: string | null) {
  const [bloqueios, setBloqueios] = useState<BloqueioAgenda[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchBloqueios = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const data = await funcionariosApi.listBloqueios(id);
      setBloqueios(data);
    } catch {
      setBloqueios([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const create = useCallback(async (id: string, data: { data: string; horaInicio?: string; horaFim?: string; motivo?: string }) => {
    const novo = await funcionariosApi.createBloqueio(id, data);
    setBloqueios((prev) => [...prev, novo]);
    return novo;
  }, []);

  const remove = useCallback(async (id: string, bloqueioId: string) => {
    await funcionariosApi.removeBloqueio(id, bloqueioId);
    setBloqueios((prev) => prev.filter((b) => b.id !== bloqueioId));
  }, []);

  useEffect(() => {
    if (funcionarioId) fetchBloqueios(funcionarioId);
    else setBloqueios([]);
  }, [funcionarioId, fetchBloqueios]);

  return { bloqueios, loading, refetch: fetchBloqueios, create, remove };
}

// ============================================================================
// DISPONIBILIDADE DO FUNCIONÁRIO
// ============================================================================

export function useFuncionarioDisponibilidade(funcionarioId: string | null, data: string) {
  const [disponibilidade, setDisponibilidade] = useState<DisponibilidadeResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchDisponibilidade = useCallback(async (id: string, d: string) => {
    if (!d) return;
    setLoading(true);
    try {
      const result = await funcionariosApi.disponibilidade(id, d);
      setDisponibilidade(result);
    } catch {
      setDisponibilidade(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (funcionarioId && data) fetchDisponibilidade(funcionarioId, data);
    else setDisponibilidade(null);
  }, [funcionarioId, data, fetchDisponibilidade]);

  return { disponibilidade, loading, refetch: fetchDisponibilidade };
}

// ============================================================================
// HORÁRIO DE FUNCIONAMENTO DA EMPRESA
// ============================================================================

export function useHorarioFuncionamento() {
  const [horarios, setHorarios] = useState<HorarioFuncionamento[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHorarios = useCallback(async () => {
    setLoading(true);
    try {
      const data = await empresaApi.listHorarioFuncionamento();
      setHorarios(data);
    } catch {
      setHorarios([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const upsert = useCallback(async (diaSemana: number, data: { horaAbertura: string; horaFechamento: string; ativo?: boolean }) => {
    const result = await empresaApi.upsertHorarioFuncionamento(diaSemana, data);
    setHorarios((prev) => {
      const idx = prev.findIndex((h) => h.diaSemana === diaSemana);
      return idx >= 0 ? prev.map((h, i) => (i === idx ? result : h)) : [...prev, result];
    });
    return result;
  }, []);

  const remove = useCallback(async (diaSemana: number) => {
    await empresaApi.removeHorarioFuncionamento(diaSemana);
    setHorarios((prev) => prev.filter((h) => h.diaSemana !== diaSemana));
  }, []);

  useEffect(() => { fetchHorarios(); }, [fetchHorarios]);

  return { horarios, loading, refetch: fetchHorarios, upsert, remove };
}

// ============================================================================
// POLÍTICA DE CANCELAMENTO
// ============================================================================

export function usePoliticaCancelamento() {
  const [politica, setPolitica] = useState<PoliticaCancelamento | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPolitica = useCallback(async () => {
    setLoading(true);
    try {
      const data = await empresaApi.getPoliticaCancelamento();
      setPolitica(data);
    } catch {
      setPolitica(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const upsert = useCallback(async (data: { prazoMinimoHoras: number; multaPercentual?: number }) => {
    const result = await empresaApi.upsertPoliticaCancelamento(data);
    setPolitica(result);
    return result;
  }, []);

  const remove = useCallback(async () => {
    await empresaApi.removePoliticaCancelamento();
    setPolitica(null);
  }, []);

  useEffect(() => { fetchPolitica(); }, [fetchPolitica]);

  return { politica, loading, refetch: fetchPolitica, upsert, remove };
}

// ============================================================================
// LISTA DE ESPERA
// ============================================================================

export function useListaEspera(apenasNaoAtendidas = true) {
  const [lista, setLista] = useState<ListaEspera[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async (atendida?: boolean) => {
    setLoading(true);
    try {
      const res = await listaEsperaApi.list({ atendida, limit: 100 });
      setLista(res.data);
      setTotal(res.total);
      setError(null);
    } catch {
      setError('Erro ao carregar lista de espera');
    } finally {
      setLoading(false);
    }
  }, []);

  const create = useCallback(async (data: { clienteId: string; servicoId: string; funcionarioId?: string; dataDesejada: string }) => {
    const novo = await listaEsperaApi.create(data);
    setLista((prev) => [novo, ...prev]);
    setTotal((t) => t + 1);
    return novo;
  }, []);

  const atender = useCallback(async (id: string) => {
    const atualizado = await listaEsperaApi.atender(id);
    setLista((prev) => prev.map((item) => (item.id === id ? atualizado : item)));
    return atualizado;
  }, []);

  const remove = useCallback(async (id: string) => {
    await listaEsperaApi.delete(id);
    setLista((prev) => prev.filter((item) => item.id !== id));
    setTotal((t) => t - 1);
  }, []);

  useEffect(() => {
    fetchAll(apenasNaoAtendidas ? false : undefined);
  }, [fetchAll, apenasNaoAtendidas]);

  return { lista, total, loading, error, refetch: fetchAll, create, atender, remove };
}

// ============================================================================
// ANIVERSARIANTES
// ============================================================================

export function useAniversariantes(mes?: number) {
  const [aniversariantes, setAniversariantes] = useState<Aniversariante[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAniversariantes = useCallback(async (m?: number) => {
    setLoading(true);
    try {
      const data = await clientesApi.aniversariantes(m);
      setAniversariantes(data);
    } catch {
      setAniversariantes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAniversariantes(mes); }, [fetchAniversariantes, mes]);

  return { aniversariantes, loading, refetch: fetchAniversariantes };
}

// ============================================================================
// HISTÓRICO DO CLIENTE
// ============================================================================

export function useClienteHistorico(clienteId: string | null) {
  const [historico, setHistorico] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHistorico = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const data = await clientesApi.historico(id);
      setHistorico(data);
    } catch {
      setHistorico([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (clienteId) fetchHistorico(clienteId);
    else setHistorico([]);
  }, [clienteId, fetchHistorico]);

  return { historico, loading, refetch: fetchHistorico };
}
