import { useAuth } from "@/contexts/AuthContext";
import { AdminSidebar } from "@/components/AdminSidebar";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Users, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Clock,
  TrendingUp,
  Activity,
  BarChart3,
  Loader2
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUsers } from "@/hooks/useUsers";
import { useFiles } from "@/hooks/useFiles";
import { useProcesses } from "@/hooks/useProcesses";

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Carregar dados da API
  const { data: usuariosData, isLoading: loadingUsers } = useUsers(0, 100);
  const { data: filesData, isLoading: loadingFiles } = useFiles(undefined, 0, 100);
  const { data: processesData, isLoading: loadingProcesses } = useProcesses("", 0, 100);

  const usuarios = usuariosData?.content || [];
  const arquivos = filesData?.content || [];
  const processos = processesData?.content || [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <AdminSidebar />

      <main className="px-4 md:pl-24 pt-24 md:pr-8 pb-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Dashboard Administrativo</h1>
            <p className="text-muted-foreground text-sm md:text-base">
              Bem-vindo de volta! Aqui está um resumo do sistema.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Usuários */}
            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/admin/usuarios')}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total de Usuários
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loadingUsers ? <Loader2 className="w-4 h-4 animate-spin" /> : usuarios.length}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Usuários no sistema
                </p>
              </CardContent>
            </Card>

            {/* Total de Arquivos */}
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total de Arquivos
                </CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loadingFiles ? <Loader2 className="w-4 h-4 animate-spin" /> : arquivos.length}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Arquivos no sistema
                </p>
              </CardContent>
            </Card>

            {/* Total Processos */}
            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/admin/processos')}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total de Processos
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loadingProcesses ? <Loader2 className="w-4 h-4 animate-spin" /> : processos.length}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Processos registrados
                </p>
              </CardContent>
            </Card>

            {/* Administradores */}
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Administradores
                </CardTitle>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {loadingUsers ? <Loader2 className="w-4 h-4 animate-spin" /> : usuarios.filter(u => u.role === "ADMIN").length}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Usuários ADMIN
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Activity */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  <CardTitle>Resumo do Sistema</CardTitle>
                </div>
                <CardDescription>
                  Dados carregados em tempo real
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm text-blue-900 dark:text-blue-200">
                      <strong>Total de Usuários:</strong> {loadingUsers ? "Carregando..." : usuarios.length}
                    </p>
                    <p className="text-sm text-blue-900 dark:text-blue-200 mt-2">
                      <strong>Total de Arquivos:</strong> {loadingFiles ? "Carregando..." : arquivos.length}
                    </p>
                    <p className="text-sm text-blue-900 dark:text-blue-200 mt-2">
                      <strong>Total de Processos:</strong> {loadingProcesses ? "Carregando..." : processos.length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  <CardTitle>Atalhos Rápidos</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <button
                  onClick={() => navigate('/admin/usuarios')}
                  className="w-full text-left p-2 hover:bg-muted rounded-lg transition"
                >
                  <p className="text-sm font-medium">Gerenciar Usuários</p>
                  <p className="text-xs text-muted-foreground">Adicionar, editar ou excluir usuários</p>
                </button>
                <button
                  onClick={() => navigate('/admin/processos')}
                  className="w-full text-left p-2 hover:bg-muted rounded-lg transition"
                >
                  <p className="text-sm font-medium">Gerenciar Processos</p>
                  <p className="text-xs text-muted-foreground">Administrar processos judiciais</p>
                </button>
                <button
                  onClick={() => navigate('/admin/documentos-pendentes')}
                  className="w-full text-left p-2 hover:bg-muted rounded-lg transition"
                >
                  <p className="text-sm font-medium">Documentos Pendentes</p>
                  <p className="text-xs text-muted-foreground">Revisar arquivos enviados</p>
                </button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
