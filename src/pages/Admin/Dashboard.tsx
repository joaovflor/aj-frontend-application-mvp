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
  BarChart3
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Dados mocados para estatísticas
  const stats = {
    totalUsuarios: 6,
    totalDocumentos: 45,
    documentosPendentes: 5,
    documentosAprovados: 32,
    documentosRejeitados: 8,
    novosUsuariosMes: 3,
    documentosHoje: 2,
    taxaAprovacao: 80,
  };

  const recentActivity = [
    {
      id: 1,
      tipo: "documento",
      acao: "aprovado",
      descricao: "Documento de habilitação aprovado",
      usuario: "João da Silva",
      tempo: "há 2 horas"
    },
    {
      id: 2,
      tipo: "usuario",
      acao: "criado",
      descricao: "Novo usuário cadastrado",
      usuario: "Maria Santos",
      tempo: "há 5 horas"
    },
    {
      id: 3,
      tipo: "documento",
      acao: "rejeitado",
      descricao: "Procuração rejeitada",
      usuario: "Carlos Oliveira",
      tempo: "há 1 dia"
    },
    {
      id: 4,
      tipo: "documento",
      acao: "pendente",
      descricao: "Novo documento para análise",
      usuario: "Ana Paula",
      tempo: "há 1 dia"
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <AdminSidebar />
      
      <main className="ml-24 pt-24 pr-8 pb-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold mb-2">Dashboard Administrativo</h1>
            <p className="text-muted-foreground">
              Bem-vindo de volta, {user?.nome.split(' ')[0]}! Aqui está um resumo do sistema.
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
                <div className="text-2xl font-bold">{stats.totalUsuarios}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  <span className="text-green-600">+{stats.novosUsuariosMes}</span> este mês
                </p>
              </CardContent>
            </Card>

            {/* Documentos Pendentes */}
            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/admin/documentos-pendentes')}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Documentos Pendentes
                </CardTitle>
                <Clock className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{stats.documentosPendentes}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Requerem atenção
                </p>
              </CardContent>
            </Card>

            {/* Documentos Aprovados */}
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Documentos Aprovados
                </CardTitle>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.documentosAprovados}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Taxa de {stats.taxaAprovacao}%
                </p>
              </CardContent>
            </Card>

            {/* Documentos Rejeitados */}
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Documentos Rejeitados
                </CardTitle>
                <XCircle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{stats.documentosRejeitados}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Total até agora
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
                  <CardTitle>Atividades Recentes</CardTitle>
                </div>
                <CardDescription>
                  Últimas ações realizadas no sistema
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-4 pb-4 border-b last:border-0">
                      <div className={`p-2 rounded-lg ${
                        activity.acao === 'aprovado' ? 'bg-green-100 dark:bg-green-900/20' :
                        activity.acao === 'rejeitado' ? 'bg-red-100 dark:bg-red-900/20' :
                        activity.acao === 'pendente' ? 'bg-yellow-100 dark:bg-yellow-900/20' :
                        'bg-blue-100 dark:bg-blue-900/20'
                      }`}>
                        {activity.tipo === 'documento' ? (
                          <FileText className={`h-4 w-4 ${
                            activity.acao === 'aprovado' ? 'text-green-600' :
                            activity.acao === 'rejeitado' ? 'text-red-600' :
                            'text-yellow-600'
                          }`} />
                        ) : (
                          <Users className="h-4 w-4 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{activity.descricao}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {activity.usuario} • {activity.tempo}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  <CardTitle>Estatísticas Rápidas</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Total de Documentos</span>
                    <span className="font-semibold">{stats.totalDocumentos}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full" 
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Aprovados</span>
                    <span className="font-semibold text-green-600">{stats.documentosAprovados}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-600 rounded-full" 
                      style={{ width: `${(stats.documentosAprovados / stats.totalDocumentos) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Pendentes</span>
                    <span className="font-semibold text-yellow-600">{stats.documentosPendentes}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-yellow-600 rounded-full" 
                      style={{ width: `${(stats.documentosPendentes / stats.totalDocumentos) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Rejeitados</span>
                    <span className="font-semibold text-red-600">{stats.documentosRejeitados}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-red-600 rounded-full" 
                      style={{ width: `${(stats.documentosRejeitados / stats.totalDocumentos) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Documentos Hoje</span>
                    <span className="font-semibold flex items-center gap-1">
                      <TrendingUp className="h-3 w-3 text-green-600" />
                      {stats.documentosHoje}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
              <CardDescription>
                Acesse rapidamente as funcionalidades mais utilizadas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => navigate('/admin/documentos-pendentes')}
                  className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors text-left"
                >
                  <Clock className="h-8 w-8 text-yellow-600" />
                  <div>
                    <p className="font-medium">Validar Documentos</p>
                    <p className="text-xs text-muted-foreground">{stats.documentosPendentes} pendentes</p>
                  </div>
                </button>

                <button
                  onClick={() => navigate('/admin/usuarios')}
                  className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors text-left"
                >
                  <Users className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="font-medium">Gerenciar Usuários</p>
                    <p className="text-xs text-muted-foreground">{stats.totalUsuarios} usuários</p>
                  </div>
                </button>

                <button
                  onClick={() => navigate('/admin/configuracoes')}
                  className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors text-left"
                >
                  <Activity className="h-8 w-8 text-purple-600" />
                  <div>
                    <p className="font-medium">Ver Relatórios</p>
                    <p className="text-xs text-muted-foreground">Análises completas</p>
                  </div>
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
