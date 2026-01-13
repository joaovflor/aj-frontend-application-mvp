import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Sobre from "./pages/Sobre";
import Servicos from "./pages/Servicos";
import Contato from "./pages/Contato";
import RecuperacoesJudiciais from "./pages/RecuperacoesJudiciais/RecuperacoesJudiciais";
import DetalhesProcesso from "./pages/Processo/Detalhes";
import UploadDocumentos from "./pages/UploadDocumentos";
import MeusDocumentos from "./pages/MeusDocumentos";
import AdminDashboard from "./pages/Admin/Dashboard";
import AdminDocumentosPendentes from "./pages/Admin/DocumentosPendentes";
import AdminDocumentosAprovados from "./pages/Admin/DocumentosAprovados";
import AdminDocumentosRejeitados from "./pages/Admin/DocumentosRejeitados";
import AdminUsuarios from "./pages/Admin/Usuarios";
import AdminEmpresas from "./pages/Admin/Empresas";
import AdminProcessos from "./pages/Admin/Processos";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider delayDuration={150}>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Rotas Públicas */}
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/sobre" element={<Sobre />} />
            <Route path="/servicos" element={<Servicos />} />
            <Route path="/contato" element={<Contato />} />

            {/* Rotas Protegidas - Credores */}
            <Route
              path="/upload-documentos"
              element={
                <ProtectedRoute>
                  <UploadDocumentos />
                </ProtectedRoute>
              }
            />
            <Route
              path="/meus-documentos"
              element={
                <ProtectedRoute>
                  <MeusDocumentos />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recuperacoes-judiciais"
              element={
                <ProtectedRoute>
                  <RecuperacoesJudiciais />
                </ProtectedRoute>
              }
            />
            <Route
              path="/processo/:id"
              element={
                <ProtectedRoute>
                  <DetalhesProcesso />
                </ProtectedRoute>
              }
            />

            {/* Rotas Protegidas - Administrador */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/documentos-pendentes"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminDocumentosPendentes />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/documentos-aprovados"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminDocumentosAprovados />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/documentos-rejeitados"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminDocumentosRejeitados />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/usuarios"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminUsuarios />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/empresas"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminEmpresas />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/processos"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminProcessos />
                </ProtectedRoute>
              }
            />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
