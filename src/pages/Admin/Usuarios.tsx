import { useState, useMemo } from "react";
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
  X,
  Loader2,
  Building2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser } from "@/hooks/useUsers";
import { useCompanies, useCreateCompany } from "@/hooks/useCompanies";
import { User, CreateUserRequest, UpdateUserRequest } from "@/integrations/api/types";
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

const AdminUsuarios = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Hooks da API
  const { data: usuariosData, isLoading, error } = useUsers(0, 100);
  const { data: empresasData, isLoading: loadingEmpresas } = useCompanies(0, 100);
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const deleteUserMutation = useDeleteUser();
  const createCompanyMutation = useCreateCompany();

  const usuarios = usuariosData?.content || [];
  const empresas = empresasData?.content || [];
  
  const [busca, setBusca] = useState("");
  const [filtroRole, setFiltroRole] = useState<string>("todos");
  
  // Modal de criar/editar
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  
  // Modal de exclusão
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "USER" as "USER" | "ADMIN",
    companyId: "",
  });

  // Estado do formulário de criar empresa
  const [showCreateCompany, setShowCreateCompany] = useState(false);
  const [newCompanyData, setNewCompanyData] = useState({
    name: "",
    cnpj: "",
    razaoSocial: "",
  });

  // Filtros
  const usuariosFiltrados = useMemo(() => {
    let filtered = [...usuarios];

    if (filtroRole !== "todos") {
      filtered = filtered.filter(u => u.role === filtroRole);
    }

    if (busca) {
      const searchLower = busca.toLowerCase();
      filtered = filtered.filter(u => 
        u.name.toLowerCase().includes(searchLower) ||
        u.email.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [usuarios, filtroRole, busca]);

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

  const getRoleBadge = (role: string) => {
    return role === "ADMIN" ? (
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

  const handleNovo = () => {
    setDialogMode("create");
    setSelectedUser(null);
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "USER",
      companyId: "",
    });
    setShowCreateCompany(false);
    setNewCompanyData({
      name: "",
      cnpj: "",
      razaoSocial: "",
    });
    setDialogOpen(true);
  };

  const handleCriarEmpresa = async () => {
    if (!newCompanyData.name) {
      toast({
        title: "Campo obrigatório",
        description: "O nome da empresa é obrigatório.",
        variant: "destructive"
      });
      return;
    }

    try {
      const novaEmpresa = await createCompanyMutation.mutateAsync(newCompanyData);

      toast({
        title: "Empresa criada!",
        description: `${newCompanyData.name} foi adicionada com sucesso.`,
      });

      // Seleciona automaticamente a empresa criada
      setFormData({ ...formData, companyId: novaEmpresa.id });

      // Fecha o formulário de criar empresa
      setShowCreateCompany(false);
      setNewCompanyData({
        name: "",
        cnpj: "",
        razaoSocial: "",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível criar a empresa.",
        variant: "destructive"
      });
    }
  };

  const handleEditar = (usuario: User) => {
    setDialogMode("edit");
    setSelectedUser(usuario);
    setFormData({
      name: usuario.name,
      email: usuario.email,
      password: "",
      role: usuario.role,
      companyId: usuario.companyId || "",
    });
    setDialogOpen(true);
  };

  const handleExcluir = (usuario: User) => {
    setUserToDelete(usuario);
    setDeleteDialogOpen(true);
  };

  const salvarUsuario = async () => {
    if (!formData.name || !formData.email) {
      toast({
        title: "Campos obrigatórios",
        description: "Nome e email são obrigatórios.",
        variant: "destructive"
      });
      return;
    }

    if (dialogMode === "create" && !formData.companyId) {
      toast({
        title: "Empresa obrigatória",
        description: "Selecione uma empresa para o usuário.",
        variant: "destructive"
      });
      return;
    }

    if (dialogMode === "create" && !formData.password) {
      toast({
        title: "Senha obrigatória",
        description: "A senha é obrigatória para criar um novo usuário.",
        variant: "destructive"
      });
      return;
    }

    if (dialogMode === "create" && formData.password.length < 6) {
      toast({
        title: "Senha muito curta",
        description: "A senha deve ter no mínimo 6 caracteres.",
        variant: "destructive"
      });
      return;
    }

    try {
      if (dialogMode === "create") {
        const requestData: CreateUserRequest = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          companyId: formData.companyId,
        };
        await createUserMutation.mutateAsync(requestData);
        
        toast({
          title: "Usuário criado!",
          description: `${formData.name} foi adicionado com sucesso.`,
        });
      } else if (selectedUser) {
        const requestData: UpdateUserRequest = {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          companyId: formData.companyId || undefined,
        };

        // Só inclui a senha se foi fornecida
        if (formData.password) {
          if (formData.password.length < 6) {
            toast({
              title: "Senha muito curta",
              description: "A senha deve ter no mínimo 6 caracteres.",
              variant: "destructive"
            });
            return;
          }
          requestData.password = formData.password;
        }

        await updateUserMutation.mutateAsync({
          id: selectedUser.id,
          data: requestData
        });

        toast({
          title: "Usuário atualizado!",
          description: `Os dados de ${formData.name} foram atualizados.`,
        });
      }
      
      setDialogOpen(false);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível salvar o usuário.",
        variant: "destructive"
      });
    }
  };

  const confirmarExclusao = async () => {
    if (!userToDelete) return;
    
    try {
      await deleteUserMutation.mutateAsync(userToDelete.id);
      
      toast({
        title: "Usuário excluído",
        description: `${userToDelete.name} foi removido do sistema.`,
      });
      
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o usuário.",
        variant: "destructive"
      });
    }
  };

  const limparFiltros = () => {
    setFiltroRole("todos");
    setBusca("");
  };

  return (
    <div className="flex h-screen">
      <AdminSidebar />

      <div className="flex-1 flex flex-col">
        <Header />

        <main className="flex-1 overflow-auto bg-muted/30 pt-20">
          <div className="container mx-auto px-4 py-8 md:pl-24">
            {/* Cabeçalho */}
            <div className="mb-8 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Administração de Usuários</h1>
                <p className="text-muted-foreground text-sm md:text-base">
                  Gerencie credores e administradores do sistema
                </p>
              </div>
              <Button onClick={handleNovo} size="lg" className="w-full md:w-auto">
                <Plus className="w-4 h-4 mr-2" />
                Novo Usuário
              </Button>
            </div>

            {/* Estatísticas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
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
                    Administradores
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">
                    {usuarios.filter(u => u.role === "ADMIN").length}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Usuários
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-blue-600">
                    {usuarios.filter(u => u.role === "USER").length}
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
                      placeholder="Buscar por nome ou email..."
                      value={busca}
                      onChange={(e) => setBusca(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  {/* Filtros */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Papel</label>
                      <Select value={filtroRole} onValueChange={setFiltroRole}>
                        <SelectTrigger>
                          <SelectValue placeholder="Todos" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todos">Todos</SelectItem>
                          <SelectItem value="USER">Credor</SelectItem>
                          <SelectItem value="ADMIN">Administrador</SelectItem>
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
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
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
                <div className="hidden md:block border rounded-lg overflow-hidden bg-white">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nome</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Empresa</TableHead>
                        <TableHead>Papel</TableHead>
                        {/* <TableHead>Cadastro</TableHead> */}
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {usuariosFiltrados.map((usuario) => {
                        const empresa = empresas.find(e => e.id === usuario.companyId);
                        return (
                          <TableRow key={usuario.id} className="hover:bg-muted/50">
                            <TableCell className="font-medium">{usuario.name}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-muted-foreground" />
                                {usuario.email}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-primary" />
                                {empresa?.name || "Não atribuída"}
                              </div>
                            </TableCell>
                            <TableCell>{getRoleBadge(usuario.role)}</TableCell>
                            {/* <TableCell className="text-sm">
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-muted-foreground" />
                                {formatarData(usuario.createdAt)}
                              </div>
                            </TableCell> */}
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
                                  onClick={() => handleExcluir(usuario)}
                                  title={usuario.id === user?.id ? "Você não pode excluir seu próprio usuário" : "Excluir"}
                                  className="text-destructive hover:text-destructive"
                                  disabled={usuario.id === user?.id}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Cards Mobile */}
                <div className="grid gap-4 md:hidden">
                  {usuariosFiltrados.map((usuario) => {
                    const empresa = empresas.find(e => e.id === usuario.companyId);
                    return (
                      <Card key={usuario.id}>
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <CardTitle className="text-base">{usuario.name}</CardTitle>
                              <CardDescription className="text-sm mt-1">
                                {usuario.email}
                              </CardDescription>
                            </div>
                            <div className="flex gap-2">
                              {getRoleBadge(usuario.role)}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Empresa:</span>{" "}
                            {empresa?.name || "Não atribuída"}
                          </div>
                          <div>
                            <span className="text-muted-foreground">Cadastro:</span>{" "}
                            {formatarData(usuario.createdAt)}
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
                              variant="destructive"
                              size="sm"
                              onClick={() => handleExcluir(usuario)}
                              disabled={usuario.id === user?.id}
                              title={usuario.id === user?.id ? "Você não pode excluir seu próprio usuário" : "Excluir"}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      {/* Modal de Criar/Editar */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "create" ? "Novo Usuário" : "Editar Usuário"}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === "create"
                ? "Preencha os dados para criar um novo usuário no sistema."
                : "Edite os dados do usuário abaixo."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                placeholder="Nome completo"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">
                Senha {dialogMode === "create" ? "*" : "(Opcional - deixe vazio para não alterar)"}
              </Label>
              <Input
                id="password"
                type="password"
                placeholder={dialogMode === "create" ? "Mínimo 6 caracteres" : "Nova senha (mínimo 6 caracteres)"}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="company">Empresa *</Label>
                {!showCreateCompany && dialogMode === "create" && (
                  <button
                    type="button"
                    onClick={() => setShowCreateCompany(true)}
                    className="text-xs text-primary hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    Criar empresa
                  </button>
                )}
              </div>

              {showCreateCompany ? (
                  <div className="space-y-3 border rounded-lg p-4 bg-muted/30">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium">Nova Empresa</p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setShowCreateCompany(false);
                          setNewCompanyData({ name: "", cnpj: "", razaoSocial: "" });
                        }}
                        className="h-6 w-6 p-0"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newCompanyName" className="text-xs">Nome *</Label>
                      <Input
                        id="newCompanyName"
                        placeholder="Nome da empresa"
                        value={newCompanyData.name}
                        onChange={(e) => setNewCompanyData({ ...newCompanyData, name: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newCompanyCnpj" className="text-xs">CNPJ</Label>
                      <Input
                        id="newCompanyCnpj"
                        placeholder="00.000.000/0000-00"
                        value={newCompanyData.cnpj}
                        onChange={(e) => setNewCompanyData({ ...newCompanyData, cnpj: e.target.value })}
                        className="h-9 text-sm"
                        maxLength={18}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newCompanyRazaoSocial" className="text-xs">Razão Social</Label>
                      <Input
                        id="newCompanyRazaoSocial"
                        placeholder="Razão social da empresa"
                        value={newCompanyData.razaoSocial}
                        onChange={(e) => setNewCompanyData({ ...newCompanyData, razaoSocial: e.target.value })}
                        className="h-9 text-sm"
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowCreateCompany(false);
                          setNewCompanyData({ name: "", cnpj: "", razaoSocial: "" });
                        }}
                        className="flex-1"
                        disabled={createCompanyMutation.isPending}
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleCriarEmpresa}
                        className="flex-1"
                        disabled={createCompanyMutation.isPending}
                      >
                        {createCompanyMutation.isPending && (
                          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        )}
                        Criar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Select
                    value={formData.companyId}
                    onValueChange={(value) => setFormData({ ...formData, companyId: value })}
                    disabled={loadingEmpresas}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={loadingEmpresas ? "Carregando empresas..." : "Selecione uma empresa"} />
                    </SelectTrigger>
                    <SelectContent>
                      {empresas.length === 0 ? (
                        <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                          <Building2 className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                          <p>Nenhuma empresa cadastrada</p>
                        </div>
                      ) : (
                        empresas.map((empresa) => (
                          <SelectItem key={empresa.id} value={empresa.id}>
                            {empresa.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Papel</Label>
              <Select
                value={formData.role}
                onValueChange={(value) =>
                  setFormData({ ...formData, role: value as "USER" | "ADMIN" })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">Credor</SelectItem>
                  <SelectItem value="ADMIN">Administrador</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={createUserMutation.isPending || updateUserMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              onClick={salvarUsuario}
              disabled={createUserMutation.isPending || updateUserMutation.isPending}
            >
              {(createUserMutation.isPending || updateUserMutation.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              {dialogMode === "create" ? "Criar" : "Atualizar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Exclusão */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir {userToDelete?.name}? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleteUserMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={confirmarExclusao}
              disabled={deleteUserMutation.isPending}
            >
              {deleteUserMutation.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsuarios;
