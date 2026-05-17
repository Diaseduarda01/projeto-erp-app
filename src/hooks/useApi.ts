import { useState, useEffect, useCallback } from 'react';
import {
  clientesApi, servicosApi, salasApi, funcionariosApi,
  pedidosApi, agendamentosApi, empresaApi,
  type Cliente, type Servico, type Sala, type Funcionario,
  type FuncionarioServico, type Pedido, type Agendamento,
  type Empresa, type FuncionarioEmpresaItem,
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

  useEffect(() => { fetchAll(dataFiltro); }, [fetchAll, dataFiltro]);

  return { agendamentos, total, loading, error, refetch: fetchAll, criar, cancelar, concluir };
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
