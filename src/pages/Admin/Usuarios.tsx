import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import { AdminSidebar } from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { 
  Users, 
  Search,
  Plus,
  Edit,
  Trash2,
  Shield,
  UserCircle,
  Mail,
  Calendar,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Tipos
interface Usuario {
  id: string;
  nome: string;
  email: string;
  tipo: "credor" | "administrador";
  cpfCnpj?: string;
  telefone?: string;
  dataCadastro: string;
  ultimoAcesso?: string;
  ativo: boolean;
}

// Dados mocados
const MOCK_USUARIOS: Usuario[] = [
  {
    id: "1",
    nome: "João da Silva",
    email: "joao@email.com",
    tipo: "credor",
    cpfCnpj: "123.456.789-00",
    telefone: "(11) 98765-4321",
    dataCadastro: "2024-01-15T10:00:00",
    ultimoAcesso: "2024-12-05T14:30:00",
    ativo: true
  },
  {
    id: "2",
    nome: "Maria Santos",
    email: "maria@email.com",
    tipo: "credor",
    cpfCnpj: "987.654.321-00",
    telefone: "(11) 91234-5678",
    dataCadastro: "2024-02-20T09:30:00",
    ultimoAcesso: "2024-12-04T16:45:00",
    ativo: true
  },
  {
    id: "3",
    nome: "Carlos Oliveira",
    email: "carlos@email.com",
    tipo: "credor",
    cpfCnpj: "456.789.123-00",
    dataCadastro: "2024-03-10T11:15:00",
    ultimoAcesso: "2024-11-30T10:20:00",
    ativo: true
  },
  {
    id: "4",
    nome: "Ana Paula",
    email: "ana@email.com",
    tipo: "credor",
    cpfCnpj: "321.654.987-00",
    telefone: "(21) 99876-5432",
    dataCadastro: "2024-04-05T15:20:00",
    ativo: false
  },
  {
    id: "5",
    nome: "Administrador Judicial",
    email: "admin@teste.com",
    tipo: "administrador",
    telefone: "(11) 3333-4444",
    dataCadastro: "2023-12-01T08:00:00",
    ultimoAcesso: "2024-12-06T09:00:00",
    ativo: true
  },
  {
    id: "6",
    nome: "Pedro Costa",
    email: "pedro@email.com",
    tipo: "credor",
    cpfCnpj: "789.123.456-00",
    dataCadastro: "2024-05-12T13:40:00",
    ativo: true
  },
];

const AdminUsuarios = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [filtroTipo, setFiltroTipo] = useState<string>("todos");
  const [filtroStatus, setFiltroStatus] = useState<string>("todos");
  
  // Modal de criar/editar
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [selectedUser, setSelectedUser] = useState<Usuario | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Modal de exclusão
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<Usuario | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    tipo: "credor" as "credor" | "administrador",
    cpfCnpj: "",
    telefone: "",
  });

  useEffect(() => {
    loadUsuarios();
  }, []);

  const loadUsuarios = async () => {
    setLoading(true);
    try {
      // TODO: Substituir por chamada real à API
      /*
      const token = localStorage.getItem('authToken');
      const response = await fetch('/api/admin/usuarios', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setUsuarios(data.usuarios);
      */
      
      await new Promise(resolve => setTimeout(resolve, 500));
      setUsuarios(MOCK_USUARIOS);
    } catch (error) {
      toast({
        title: "Erro ao carregar usuários",
        description: "Não foi possível carregar a lista de usuários.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Filtros
  const usuariosFiltrados = useMemo(() => {
    let filtered = [...usuarios];

    if (filtroTipo !== "todos") {
      filtered = filtered.filter(u => u.tipo === filtroTipo);
    }

    if (filtroStatus !== "todos") {
      const isAtivo = filtroStatus === "ativo";
      filtered = filtered.filter(u => u.ativo === isAtivo);
    }

    if (busca) {
      const searchLower = busca.toLowerCase();
      filtered = filtered.filter(u => 
        u.nome.toLowerCase().includes(searchLower) ||
        u.email.toLowerCase().includes(searchLower) ||
        u.cpfCnpj?.includes(searchLower)
      );
    }

    return filtered;
  }, [usuarios, filtroTipo, filtroStatus, busca]);

  const formatarData = (dataISO: string) => {
    const data = new Date(dataISO);
    return data.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTipoBadge = (tipo: string) => {
    return tipo === "administrador" ? (
      <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-200">
        <Shield className="w-3 h-3 mr-1" />
        Administrador
      </Badge>
    ) : (
      <Badge variant="secondary">
        <UserCircle className="w-3 h-3 mr-1" />
        Credor
      </Badge>
    );
  };

  const getStatusBadge = (ativo: boolean) => {
    return ativo ? (
      <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
        Ativo
      </Badge>
    ) : (
      <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">
        Inativo
      </Badge>
    );
  };

  const handleNovo = () => {
    setDialogMode("create");
    setSelectedUser(null);
    setFormData({
      nome: "",
      email: "",
      tipo: "credor",
      cpfCnpj: "",
      telefone: "",
    });
    setDialogOpen(true);
  };

  const handleEditar = (usuario: Usuario) => {
    setDialogMode("edit");
    setSelectedUser(usuario);
    setFormData({
      nome: usuario.nome,
      email: usuario.email,
      tipo: usuario.tipo,
      cpfCnpj: usuario.cpfCnpj || "",
      telefone: usuario.telefone || "",
    });
    setDialogOpen(true);
  };

  const handleExcluir = (usuario: Usuario) => {
    setUserToDelete(usuario);
    setDeleteDialogOpen(true);
  };

  const handleToggleStatus = async (usuario: Usuario) => {
    try {
      // TODO: Substituir por chamada real à API
      /*
      const token = localStorage.getItem('authToken');
      await fetch(`/api/admin/usuarios/${usuario.id}/toggle-status`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      */
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setUsuarios(prev => prev.map(u => 
        u.id === usuario.id ? { ...u, ativo: !u.ativo } : u
      ));
      
      toast({
        title: usuario.ativo ? "Usuário desativado" : "Usuário ativado",
        description: `${usuario.nome} foi ${usuario.ativo ? "desativado" : "ativado"} com sucesso.`,
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível alterar o status do usuário.",
        variant: "destructive"
      });
    }
  };

  const salvarUsuario = async () => {
    if (!formData.nome || !formData.email) {
      toast({
        title: "Campos obrigatórios",
        description: "Nome e email são obrigatórios.",
        variant: "destructive"
      });
      return;
    }

    setActionLoading(true);
    try {
      // TODO: Substituir por chamada real à API
      /*
      const token = localStorage.getItem('authToken');
      const endpoint = dialogMode === "create" 
        ? '/api/admin/usuarios'
        : `/api/admin/usuarios/${selectedUser?.id}`;
      
      const response = await fetch(endpoint, {
        method: dialogMode === "create" ? 'POST' : 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      */
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (dialogMode === "create") {
        const novoUsuario: Usuario = {
          id: String(Date.now()),
          ...formData,
          dataCadastro: new Date().toISOString(),
          ativo: true
        };
        setUsuarios(prev => [novoUsuario, ...prev]);
        
        toast({
          title: "Usuário criado!",
          description: `${formData.nome} foi adicionado com sucesso.`,
        });
      } else {
        setUsuarios(prev => prev.map(u => 
          u.id === selectedUser?.id 
            ? { ...u, ...formData }
            : u
        ));
        
        toast({
          title: "Usuário atualizado!",
          description: `Os dados de ${formData.nome} foram atualizados.`,
        });
      }
      
      setDialogOpen(false);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível salvar o usuário.",
        variant: "destructive"
      });
    } finally {
      setActionLoading(false);
    }
  };

  const confirmarExclusao = async () => {
    if (!userToDelete) return;
    
    setActionLoading(true);
    try {
      // TODO: Substituir por chamada real à API
      /*
      const token = localStorage.getItem('authToken');
      await fetch(`/api/admin/usuarios/${userToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      */
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setUsuarios(prev => prev.filter(u => u.id !== userToDelete.id));
      
      toast({
        title: "Usuário excluído",
        description: `${userToDelete.nome} foi removido do sistema.`,
      });
      
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o usuário.",
        variant: "destructive"
      });
    } finally {
      setActionLoading(false);
    }
  };

  const limparFiltros = () => {
    setFiltroTipo("todos");
    setFiltroStatus("todos");
    setBusca("");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <AdminSidebar />
      
      <main className="ml-24 pt-24 pr-8 pb-8">
        <div className="max-w-7xl mx-auto">
        {/* Cabeçalho */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Administração de Usuários</h1>
            <p className="text-muted-foreground">
              Gerencie credores e administradores do sistema
            </p>
          </div>
          <Button onClick={handleNovo} size="lg">
            <Plus className="w-4 h-4 mr-2" />
            Novo Usuário
          </Button>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total de Usuários
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{usuarios.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Credores
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {usuarios.filter(u => u.tipo === "credor").length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Administradores
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {usuarios.filter(u => u.tipo === "administrador").length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ativos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">
                {usuarios.filter(u => u.ativo).length}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Busca e Filtros */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="space-y-4">
              {/* Busca */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome, email ou CPF/CNPJ..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  className="pl-10"
                />
                {busca && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                    onClick={() => setBusca("")}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {/* Filtros */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Tipo</label>
                  <Select value={filtroTipo} onValueChange={setFiltroTipo}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos</SelectItem>
                      <SelectItem value="credor">Credores</SelectItem>
                      <SelectItem value="administrador">Administradores</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Status</label>
                  <Select value={filtroStatus} onValueChange={setFiltroStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos</SelectItem>
                      <SelectItem value="ativo">Ativos</SelectItem>
                      <SelectItem value="inativo">Inativos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <Button 
                    variant="outline" 
                    onClick={limparFiltros}
                    className="w-full"
                  >
                    Limpar Filtros
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de Usuários */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : usuariosFiltrados.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Users className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">Nenhum usuário encontrado</h3>
              <p className="text-muted-foreground text-center">
                Não há usuários que correspondam aos filtros selecionados.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Tabela Desktop */}
            <div className="hidden md:block border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>CPF/CNPJ</TableHead>
                    <TableHead>Telefone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Cadastro</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usuariosFiltrados.map((usuario) => (
                    <TableRow key={usuario.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">{usuario.nome}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          {usuario.email}
                        </div>
                      </TableCell>
                      <TableCell>{getTipoBadge(usuario.tipo)}</TableCell>
                      <TableCell className="font-mono text-sm">
                        {usuario.cpfCnpj || "-"}
                      </TableCell>
                      <TableCell className="text-sm">
                        {usuario.telefone || "-"}
                      </TableCell>
                      <TableCell>{getStatusBadge(usuario.ativo)}</TableCell>
                      <TableCell className="text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {formatarData(usuario.dataCadastro)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditar(usuario)}
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleStatus(usuario)}
                            title={usuario.ativo ? "Desativar" : "Ativar"}
                          >
                            {usuario.ativo ? "Desativar" : "Ativar"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleExcluir(usuario)}
                            title="Excluir"
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Cards Mobile */}
            <div className="grid gap-4 md:hidden">
              {usuariosFiltrados.map((usuario) => (
                <Card key={usuario.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base">{usuario.nome}</CardTitle>
                        <CardDescription className="text-sm mt-1">
                          {usuario.email}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        {getTipoBadge(usuario.tipo)}
                        {getStatusBadge(usuario.ativo)}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    {usuario.cpfCnpj && (
                      <div>
                        <span className="text-muted-foreground">CPF/CNPJ:</span>{" "}
                        <span className="font-mono">{usuario.cpfCnpj}</span>
                      </div>
                    )}
                    {usuario.telefone && (
                      <div>
                        <span className="text-muted-foreground">Telefone:</span>{" "}
                        {usuario.telefone}
                      </div>
                    )}
                    <div>
                      <span className="text-muted-foreground">Cadastro:</span>{" "}
                      {formatarData(usuario.dataCadastro)}
                    </div>
                    
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditar(usuario)}
                        className="flex-1"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleStatus(usuario)}
                        className="flex-1"
                      >
                        {usuario.ativo ? "Desativar" : "Ativar"}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleExcluir(usuario)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
        </div>
      </main>

      {/* Modal de Criar/Editar */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "create" ? "Novo Usuário" : "Editar Usuário"}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === "create" 
                ? "Preencha os dados para criar um novo usuário."
                : "Atualize os dados do usuário."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nome">
                Nome Completo <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nome"
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                placeholder="Ex: João da Silva"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@exemplo.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo de Usuário</Label>
              <Select 
                value={formData.tipo} 
                onValueChange={(value: "credor" | "administrador") => 
                  setFormData({ ...formData, tipo: value })
                }
              >
                <SelectTrigger id="tipo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credor">Credor</SelectItem>
                  <SelectItem value="administrador">Administrador</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cpfCnpj">CPF/CNPJ</Label>
              <Input
                id="cpfCnpj"
                value={formData.cpfCnpj}
                onChange={(e) => setFormData({ ...formData, cpfCnpj: e.target.value })}
                placeholder="000.000.000-00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone">Telefone</Label>
              <Input
                id="telefone"
                value={formData.telefone}
                onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                placeholder="(00) 00000-0000"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={actionLoading}
            >
              Cancelar
            </Button>
            <Button onClick={salvarUsuario} disabled={actionLoading}>
              {actionLoading ? "Salvando..." : dialogMode === "create" ? "Criar Usuário" : "Salvar Alterações"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Exclusão */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>

          {userToDelete && (
            <div className="bg-muted p-3 rounded-lg">
              <p className="font-medium">{userToDelete.nome}</p>
              <p className="text-sm text-muted-foreground">{userToDelete.email}</p>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={actionLoading}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={confirmarExclusao}
              disabled={actionLoading}
            >
              {actionLoading ? "Excluindo..." : "Confirmar Exclusão"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsuarios;
