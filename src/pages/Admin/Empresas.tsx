import { useState, useMemo, useEffect } from "react";
import Header from "@/components/Header";
import { AdminSidebar } from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Building2,
  Search,
  Plus,
  Edit,
  Trash2,
  Calendar,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCompanies, useCreateCompany, useUpdateCompany, useDeleteCompany } from "@/hooks/useCompanies";
import { Company, CreateCompanyRequest, UpdateCompanyRequest } from "@/integrations/api/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

const AdminEmpresas = () => {
  const { toast } = useToast();

  // Hooks da API
  const { data: empresasData, isLoading } = useCompanies(0, 100);
  const createCompanyMutation = useCreateCompany();
  const updateCompanyMutation = useUpdateCompany();
  const deleteCompanyMutation = useDeleteCompany();

  const empresas = empresasData?.content || [];

  const [busca, setBusca] = useState("");

  // Modal de criar/editar
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

  // Modal de exclusão
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    cnpj: "",
    razaoSocial: "",
  });

  // Estado de validação do CNPJ
  const [cnpjValido, setCnpjValido] = useState<boolean | null>(null);
  const [mostrarErroCnpj, setMostrarErroCnpj] = useState(false);

  // useEffect para delay na validação do CNPJ
  useEffect(() => {
    if (cnpjValido === false) {
      const timer = setTimeout(() => {
        setMostrarErroCnpj(true);
      }, 800); // Aguarda 800ms após parar de digitar

      return () => clearTimeout(timer);
    } else {
      setMostrarErroCnpj(false);
    }
  }, [cnpjValido]);

  // Filtros
  const empresasFiltradas = useMemo(() => {
    let filtered = [...empresas];

    if (busca) {
      const searchLower = busca.toLowerCase();
      filtered = filtered.filter(e =>
        e.name.toLowerCase().includes(searchLower) ||
        e.cnpj?.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [empresas, busca]);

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

  const formatarCNPJ = (cnpj?: string) => {
    if (!cnpj) return "Não informado";
    // Formata CNPJ: 00.000.000/0000-00
    return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  };

  const aplicarMascaraCNPJ = (valor: string) => {
    // Remove tudo que não é dígito
    const apenasNumeros = valor.replace(/\D/g, '');

    // Limita a 14 dígitos
    const limitado = apenasNumeros.slice(0, 14);

    // Aplica a máscara progressivamente
    if (limitado.length <= 2) {
      return limitado;
    } else if (limitado.length <= 5) {
      return limitado.replace(/^(\d{2})(\d{0,3})/, '$1.$2');
    } else if (limitado.length <= 8) {
      return limitado.replace(/^(\d{2})(\d{3})(\d{0,3})/, '$1.$2.$3');
    } else if (limitado.length <= 12) {
      return limitado.replace(/^(\d{2})(\d{3})(\d{3})(\d{0,4})/, '$1.$2.$3/$4');
    } else {
      return limitado.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{0,2})/, '$1.$2.$3/$4-$5');
    }
  };

  const removerMascaraCNPJ = (valor: string) => {
    return valor.replace(/\D/g, '');
  };

  const validarCNPJ = (cnpj: string): boolean => {
    const apenasNumeros = cnpj.replace(/\D/g, '');

    // Se estiver vazio, é válido (campo opcional)
    if (apenasNumeros.length === 0) return true;

    // Se não tiver 14 dígitos, é inválido
    if (apenasNumeros.length !== 14) return false;

    // Verifica se todos os dígitos são iguais (CNPJ inválido)
    if (/^(\d)\1{13}$/.test(apenasNumeros)) return false;

    // Validação do primeiro dígito verificador
    const pesos1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let soma = 0;
    for (let i = 0; i < 12; i++) {
      soma += parseInt(apenasNumeros.charAt(i)) * pesos1[i];
    }
    const resto1 = soma % 11;
    const digito1 = resto1 < 2 ? 0 : 11 - resto1;

    if (digito1 !== parseInt(apenasNumeros.charAt(12))) return false;

    // Validação do segundo dígito verificador
    const pesos2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    soma = 0;
    for (let i = 0; i < 13; i++) {
      soma += parseInt(apenasNumeros.charAt(i)) * pesos2[i];
    }
    const resto2 = soma % 11;
    const digito2 = resto2 < 2 ? 0 : 11 - resto2;

    if (digito2 !== parseInt(apenasNumeros.charAt(13))) return false;

    return true;
  };

  const handleNovo = () => {
    setDialogMode("create");
    setSelectedCompany(null);
    setFormData({
      name: "",
      cnpj: "",
      razaoSocial: "",
    });
    setCnpjValido(null);
    setMostrarErroCnpj(false);
    setDialogOpen(true);
  };

  const handleEditar = (empresa: Company) => {
    setDialogMode("edit");
    setSelectedCompany(empresa);
    const cnpjFormatado = empresa.cnpj ? aplicarMascaraCNPJ(empresa.cnpj) : "";
    setFormData({
      name: empresa.name,
      cnpj: cnpjFormatado,
      razaoSocial: empresa.razaoSocial || "",
    });
    setCnpjValido(cnpjFormatado ? validarCNPJ(cnpjFormatado) : null);
    setMostrarErroCnpj(false);
    setDialogOpen(true);
  };

  const handleExcluir = (empresa: Company) => {
    setCompanyToDelete(empresa);
    setDeleteDialogOpen(true);
  };

  const salvarEmpresa = async () => {
    if (!formData.name) {
      toast({
        title: "Campo obrigatório",
        description: "O nome da empresa é obrigatório.",
        variant: "destructive"
      });
      return;
    }

    if (formData.cnpj && !validarCNPJ(formData.cnpj)) {
      toast({
        title: "CNPJ inválido",
        description: "Por favor, insira um CNPJ válido ou deixe o campo vazio.",
        variant: "destructive"
      });
      return;
    }

    try {
      if (dialogMode === "create") {
        const requestData: CreateCompanyRequest = {
          name: formData.name,
          cnpj: formData.cnpj ? removerMascaraCNPJ(formData.cnpj) : undefined,
          razaoSocial: formData.razaoSocial || undefined,
        };
        await createCompanyMutation.mutateAsync(requestData);

        toast({
          title: "Empresa criada!",
          description: `${formData.name} foi adicionada com sucesso.`,
        });
      } else if (selectedCompany) {
        const requestData: UpdateCompanyRequest = {
          name: formData.name,
          cnpj: formData.cnpj ? removerMascaraCNPJ(formData.cnpj) : undefined,
          razaoSocial: formData.razaoSocial || undefined,
        };

        await updateCompanyMutation.mutateAsync({
          id: selectedCompany.id,
          data: requestData
        });

        toast({
          title: "Empresa atualizada!",
          description: `Os dados de ${formData.name} foram atualizados.`,
        });
      }

      setDialogOpen(false);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível salvar a empresa.",
        variant: "destructive"
      });
    }
  };

  const confirmarExclusao = async () => {
    if (!companyToDelete) return;

    try {
      await deleteCompanyMutation.mutateAsync(companyToDelete.id);

      toast({
        title: "Empresa excluída",
        description: `${companyToDelete.name} foi removida do sistema.`,
      });

      setDeleteDialogOpen(false);
      setCompanyToDelete(null);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível excluir a empresa.",
        variant: "destructive"
      });
    }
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
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Administração de Empresas</h1>
                <p className="text-muted-foreground text-sm md:text-base">
                  Gerencie as empresas do sistema
                </p>
              </div>
              <Button onClick={handleNovo} size="lg" className="w-full md:w-auto">
                <Plus className="w-4 h-4 mr-2" />
                Nova Empresa
              </Button>
            </div>

            {/* Estatísticas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total de Empresas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{empresas.length}</p>
                </CardContent>
              </Card>
            </div>

            {/* Busca */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Buscar Empresa</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Nome ou CNPJ..."
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Lista de Empresas */}
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : empresasFiltradas.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Building2 className="w-16 h-16 text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Nenhuma empresa encontrada</h3>
                  <p className="text-muted-foreground text-center">
                    {busca
                      ? "Nenhuma empresa corresponde à sua busca."
                      : "Não há empresas cadastradas."}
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
                        <TableHead>CNPJ</TableHead>
                        <TableHead>Data de Cadastro</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {empresasFiltradas.map((empresa) => (
                        <TableRow key={empresa.id} className="hover:bg-muted/50">
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-primary flex-shrink-0" />
                              {empresa.name}
                            </div>
                          </TableCell>
                          <TableCell>
                            {formatarCNPJ(empresa.cnpj)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              {formatarData(empresa.createdAt)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditar(empresa)}
                                title="Editar"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleExcluir(empresa)}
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
                  {empresasFiltradas.map((empresa) => (
                    <Card key={empresa.id}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-base flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-primary" />
                              {empresa.name}
                            </CardTitle>
                            <CardDescription className="text-sm mt-1">
                              {formatarCNPJ(empresa.cnpj)}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Cadastro:</span>{" "}
                          {formatarData(empresa.createdAt)}
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditar(empresa)}
                            className="flex-1"
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Editar
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleExcluir(empresa)}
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
      </div>

      {/* Modal de Criar/Editar */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "create" ? "Nova Empresa" : "Editar Empresa"}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === "create"
                ? "Preencha os dados para cadastrar uma nova empresa."
                : "Edite os dados da empresa abaixo."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                placeholder="Nome da empresa"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cnpj">CNPJ (Opcional)</Label>
              <Input
                id="cnpj"
                placeholder="00.000.000/0000-00"
                value={formData.cnpj}
                onChange={(e) => {
                  const valorFormatado = aplicarMascaraCNPJ(e.target.value);
                  setFormData({ ...formData, cnpj: valorFormatado });

                  // Valida somente se tiver algum conteúdo
                  if (valorFormatado) {
                    const valido = validarCNPJ(valorFormatado);
                    setCnpjValido(valido);
                  } else {
                    setCnpjValido(null);
                  }
                }}
                maxLength={18}
                className={
                  cnpjValido === false
                    ? "border-red-500 focus-visible:ring-red-500"
                    : cnpjValido === true
                    ? "border-green-500 focus-visible:ring-green-500"
                    : ""
                }
              />
              {mostrarErroCnpj && cnpjValido === false && (
                <p className="text-xs text-red-500">CNPJ inválido</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="razaoSocial">Razão Social (Opcional)</Label>
              <Input
                id="razaoSocial"
                placeholder="Razão social da empresa"
                value={formData.razaoSocial}
                onChange={(e) => setFormData({ ...formData, razaoSocial: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={createCompanyMutation.isPending || updateCompanyMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              onClick={salvarEmpresa}
              disabled={createCompanyMutation.isPending || updateCompanyMutation.isPending}
            >
              {(createCompanyMutation.isPending || updateCompanyMutation.isPending) && (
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
              Tem certeza que deseja excluir {companyToDelete?.name}? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleteCompanyMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={confirmarExclusao}
              disabled={deleteCompanyMutation.isPending}
            >
              {deleteCompanyMutation.isPending && (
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

export default AdminEmpresas;
