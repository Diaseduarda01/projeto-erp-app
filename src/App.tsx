import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { Loader2 } from "lucide-react";

const Login = lazy(() => import("./pages/Login"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const Agendamentos = lazy(() => import("./pages/admin/Agendamentos"));
const Clientes = lazy(() => import("./pages/admin/Clientes"));
const Configuracoes = lazy(() => import("./pages/admin/Configuracoes"));
const Servicos = lazy(() => import("./pages/admin/Servicos"));
const Salas = lazy(() => import("./pages/admin/Salas"));
const Funcionarios = lazy(() => import("./pages/admin/Funcionarios"));
const RecuperarSenha = lazy(() => import("./pages/RecuperarSenha"));
const RedefinirSenha = lazy(() => import("./pages/RedefinirSenha"));
const Cadastro = lazy(() => import("./pages/Cadastro"));
const AceitarConvite = lazy(() => import("./pages/AceitarConvite"));
const VerificarEmail = lazy(() => import("./pages/VerificarEmail"));
const AuthGoogleCallback = lazy(() => import("./pages/AuthGoogleCallback"));
const PlatformAdminLayout = lazy(() => import("./components/platform-admin/PlatformAdminLayout"));
const PlatformEmpresas = lazy(() => import("./pages/platform-admin/Empresas"));
const Chatbot = lazy(() => import("./pages/admin/Chatbot"));
const ListaEspera = lazy(() => import("./pages/admin/ListaEspera"));
const Disponibilidade = lazy(() => import("./pages/admin/Disponibilidade"));
const Relatorios = lazy(() => import("./pages/admin/Relatorios"));
const Financeiro = lazy(() => import("./pages/admin/Financeiro"));
const Estoque = lazy(() => import("./pages/admin/Estoque"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
  </div>
);

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function SuperAdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, superAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!superAdmin) return <Navigate to="/admin" replace />;
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="light" storageKey="erp-ui-theme">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<Navigate to="/login" replace />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/recuperar-senha" element={<RecuperarSenha />} />
                  <Route path="/redefinir-senha" element={<RedefinirSenha />} />
                  <Route path="/cadastro" element={<Cadastro />} />
                  <Route path="/aceitar-convite" element={<AceitarConvite />} />
                  <Route path="/verificar-email" element={<VerificarEmail />} />
                  <Route path="/auth/google/callback" element={<AuthGoogleCallback />} />

                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute>
                        <AdminLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<Dashboard />} />
                    <Route path="agendamentos" element={<Agendamentos />} />
                    <Route path="servicos" element={<Servicos />} />
                    <Route path="clientes" element={<Clientes />} />
                    <Route path="salas" element={<Salas />} />
                    <Route path="funcionarios" element={<Funcionarios />} />
                    <Route path="configuracoes" element={<Configuracoes />} />
                    <Route path="lista-espera" element={<ListaEspera />} />
                    <Route path="chatbot" element={<Chatbot />} />
                    <Route path="disponibilidade" element={<Disponibilidade />} />
                    <Route path="relatorios" element={<Relatorios />} />
                    <Route path="financeiro" element={<Financeiro />} />
                    <Route path="estoque" element={<Estoque />} />
                  </Route>

                  <Route
                    path="/platform-admin"
                    element={
                      <SuperAdminRoute>
                        <PlatformAdminLayout />
                      </SuperAdminRoute>
                    }
                  >
                    <Route index element={<PlatformEmpresas />} />
                  </Route>

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
