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
  FileText,
  Search,
  Plus,
  Edit,
  Trash2,
  Calendar,
  X,
  Loader2,
  Building2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCompanies } from "@/hooks/useCompanies";
import { useCreateProcess, useUpdateProcess, useDeleteProcess } from "@/hooks/useProcesses";
import { Process, CreateProcessRequest } from "@/integrations/api/types";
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
import apiClient from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

interface ProcessListResponse {
  content: Process[];
  totalElements: number;
}

const AdminProcessos = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  // Estado para empresa selecionada
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>("");

  // Hooks da API
  const { data: empresasData, isLoading: loadingEmpresas } = useCompanies(0, 100);
  const empresas = empresasData?.content || [];

  // Buscar processos da empresa selecionada
  const { data: processosData, isLoading: loadingProcessos, refetch: refetchProcessos } = useQuery<ProcessListResponse>({
    queryKey: ['processes', selectedCompanyId],
    queryFn: async () => {
      if (!selectedCompanyId) {
        return { content: [], totalElements: 0 };
      }
      const response = await apiClient.get<ProcessListResponse>('/processes', {
        params: {
          companyId: selectedCompanyId,
          page: 0,
          size: 1000
        }
      });
      return response.data;
    },
    enabled: !!selectedCompanyId,
  });

  const processos = processosData?.content || [];

  const createProcessMutation = useCreateProcess();
  const updateProcessMutation = useUpdateProcess("");
  const deleteProcessMutation = useDeleteProcess();

  const [busca, setBusca] = useState("");

  // Modal de criar/editar
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [selectedProcess, setSelectedProcess] = useState<Process | null>(null);

  // Modal de exclusão
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [processToDelete, setProcessToDelete] = useState<Process | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    processNumber: "",
    companyId: "",
  });

  // Filtros
  const processosFiltrados = useMemo(() => {
    let filtered = [...processos];

    if (busca) {
      const searchLower = busca.toLowerCase();
      filtered = filtered.filter(p =>
        p.processNumber.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [processos, busca]);

  const formatarData = (dataISO: string) => {
    const data = new Date(dataISO);
    return data.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const handleNovo = () => {
    if (!selectedCompanyId) {
      toast({
        title: "Selecione uma empresa",
        description: "Você precisa selecionar uma empresa primeiro.",
        variant: "destructive"
      });
      return;
    }

    setDialogMode("create");
    setSelectedProcess(null);
    setFormData({
      processNumber: "",
      companyId: selectedCompanyId,
    });
    setDialogOpen(true);
  };

  const handleEditar = (processo: Process) => {
    setDialogMode("edit");
    setSelectedProcess(processo);
    setFormData({
      processNumber: processo.processNumber,
      companyId: processo.companyId,
    });
    setDialogOpen(true);
  };

  const handleExcluir = (processo: Process) => {
    setProcessToDelete(processo);
    setDeleteDialogOpen(true);
  };

  const salvarProcesso = async () => {
    if (!formData.processNumber) {
      toast({
        title: "Campo obrigatório",
        description: "O número do processo é obrigatório.",
        variant: "destructive"
      });
      return;
    }

    if (!formData.companyId) {
      toast({
        title: "Empresa obrigatória",
        description: "Selecione uma empresa para o processo.",
        variant: "destructive"
      });
      return;
    }

    try {
      if (dialogMode === "create") {
        const requestData: CreateProcessRequest = {
          processNumber: formData.processNumber,
          companyId: formData.companyId,
        };
        await createProcessMutation.mutateAsync(requestData);

        toast({
          title: "Processo criado!",
          description: `Processo ${formData.processNumber} foi adicionado com sucesso.`,
        });

        refetchProcessos();
      } else if (selectedProcess) {
        const requestData: Partial<CreateProcessRequest> = {
          processNumber: formData.processNumber,
          companyId: formData.companyId,
        };

        await updateProcessMutation.mutateAsync({
          id: selectedProcess.id,
          data: requestData
        });

        toast({
          title: "Processo atualizado!",
          description: `Os dados do processo ${formData.processNumber} foram atualizados.`,
        });

        refetchProcessos();
      }

      setDialogOpen(false);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível salvar o processo.",
        variant: "destructive"
      });
    }
  };

  const confirmarExclusao = async () => {
    if (!processToDelete) return;

    try {
      await deleteProcessMutation.mutateAsync(processToDelete.id);

      toast({
        title: "Processo excluído",
        description: `Processo ${processToDelete.processNumber} foi removido do sistema.`,
      });

      refetchProcessos();
      setDeleteDialogOpen(false);
      setProcessToDelete(null);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o processo.",
        variant: "destructive"
      });
    }
  };

  const limparFiltros = () => {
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
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Administração de Processos</h1>
                <p className="text-muted-foreground text-sm md:text-base">
                  Gerencie os processos judiciais por empresa
                </p>
              </div>
              <Button onClick={handleNovo} size="lg" className="w-full md:w-auto" disabled={!selectedCompanyId}>
                <Plus className="w-4 h-4 mr-2" />
                Novo Processo
              </Button>
            </div>

            {/* Seleção de Empresa */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Selecione uma Empresa</CardTitle>
                <CardDescription>
                  Escolha a empresa para visualizar e gerenciar seus processos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Select
                  value={selectedCompanyId}
                  onValueChange={(value) => {
                    setSelectedCompanyId(value);
                    setBusca("");
                  }}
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
              </CardContent>
            </Card>

            {selectedCompanyId && (
              <>
                {/* Estatísticas */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Total de Processos
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold">{processos.length}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Empresa Selecionada
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-lg font-semibold text-primary">
                        {empresas.find(e => e.id === selectedCompanyId)?.name || "N/A"}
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
                          placeholder="Buscar por número do processo..."
                          value={busca}
                          onChange={(e) => setBusca(e.target.value)}
                          className="pl-10"
                        />
                      </div>

                      {/* Filtros */}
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
                  </CardContent>
                </Card>

                {/* Lista de Processos */}
                {loadingProcessos ? (
                  <div className="flex justify-center items-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : processosFiltrados.length === 0 ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <FileText className="w-16 h-16 text-muted-foreground mb-4" />
                      <h3 className="text-xl font-semibold mb-2">Nenhum processo encontrado</h3>
                      <p className="text-muted-foreground text-center">
                        {busca
                          ? "Não há processos que correspondam à busca."
                          : "Esta empresa ainda não possui processos cadastrados."}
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
                            <TableHead>Número do Processo</TableHead>
                            <TableHead>Data de Abertura</TableHead>
                            <TableHead className="text-right">Ações</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {processosFiltrados.map((processo) => (
                            <TableRow key={processo.id} className="hover:bg-muted/50">
                              <TableCell className="font-medium">{processo.processNumber}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Calendar className="w-4 h-4 text-muted-foreground" />
                                  {formatarData(processo.createdAt)}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEditar(processo)}
                                    title="Editar"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleExcluir(processo)}
                                    title="Excluir"
                                    className="text-destructive hover:text-destructive"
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
                      {processosFiltrados.map((processo) => (
                        <Card key={processo.id}>
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <CardTitle className="text-base">{processo.processNumber}</CardTitle>
                                <CardDescription className="text-sm mt-1">
                                  Aberto em {formatarData(processo.createdAt)}
                                </CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-2 text-sm">
                            <div className="flex gap-2 pt-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditar(processo)}
                                className="flex-1"
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                Editar
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleExcluir(processo)}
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
              {dialogMode === "create" ? "Novo Processo" : "Editar Processo"}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === "create"
                ? "Preencha os dados para criar um novo processo no sistema."
                : "Edite os dados do processo abaixo."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="processNumber">Número do Processo *</Label>
              <Input
                id="processNumber"
                placeholder="0001234-56.2025.8.19.0001"
                value={formData.processNumber}
                onChange={(e) => setFormData({ ...formData, processNumber: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company">Empresa *</Label>
              <Select
                value={formData.companyId}
                onValueChange={(value) => setFormData({ ...formData, companyId: value })}
                disabled={loadingEmpresas || dialogMode === "edit"}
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
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={createProcessMutation.isPending || updateProcessMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              onClick={salvarProcesso}
              disabled={createProcessMutation.isPending || updateProcessMutation.isPending}
            >
              {(createProcessMutation.isPending || updateProcessMutation.isPending) && (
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
              Tem certeza que deseja excluir o processo {processToDelete?.processNumber}? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleteProcessMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={confirmarExclusao}
              disabled={deleteProcessMutation.isPending}
            >
              {deleteProcessMutation.isPending && (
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

export default AdminProcessos;
