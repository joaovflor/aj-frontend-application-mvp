import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Search,
  Loader2,
  Download,
  Eye,
  Trash2,
  Calendar,
  Upload as UploadIcon,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useFiles, useDownloadFile, useDeleteFile } from "@/hooks/useFiles";
import { useProcesses } from "@/hooks/useProcesses";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const MeusDocumentos = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  // Hooks da API
  const { data: filesData, isLoading: isLoadingFiles, refetch: refetchFiles } = useFiles(undefined, 0, 1000);
  const { data: processesData, isLoading: isLoadingProcesses } = useProcesses(user?.companyId || "", 0, 1000);
  const downloadFileMutation = useDownloadFile();
  const deleteFileMutation = useDeleteFile();

  const isLoading = isLoadingFiles || isLoadingProcesses;

  const files = filesData?.content || [];
  const processes = processesData?.content || [];

  const [busca, setBusca] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<any>(null);

  const itemsPerPage = 20;

  // Obter nome do processo
  const getProcessName = (processId: string) => {
    const process = processes.find(p => p.id === processId);
    return process ? process.processNumber : "N/A";
  };

  // Filtrar documentos
  const documentosFiltrados = useMemo(() => {
    let filtered = [...files];

    if (busca) {
      const searchLower = busca.toLowerCase();
      filtered = filtered.filter(f => {
        const fileName = f.name.toLowerCase();
        const processName = getProcessName(f.processId).toLowerCase();
        return fileName.includes(searchLower) || processName.includes(searchLower);
      });
    }

    return filtered;
  }, [files, busca, processes]);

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

  const formatarTamanho = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const getVisibilityBadge = (visibility: string) => {
    return visibility === "PUBLIC" ? (
      <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
        Público
      </Badge>
    ) : (
      <Badge variant="secondary">
        Privado
      </Badge>
    );
  };

  const handleDownload = async (fileId: string, fileName: string) => {
    try {
      const result = await downloadFileMutation.mutateAsync(fileId);

      // Abrir URL em nova aba
      if (result.url) {
        window.open(result.url, '_blank');
      }

      toast({
        title: "Download iniciado",
        description: `O arquivo ${fileName} será baixado em breve.`,
      });
    } catch (error) {
      toast({
        title: "Erro ao baixar",
        description: "Não foi possível baixar o arquivo.",
        variant: "destructive"
      });
    }
  };

  const handleView = async (fileId: string, fileName: string) => {
    try {
      const result = await downloadFileMutation.mutateAsync(fileId);

      // Abrir URL em nova aba para visualização
      if (result.url) {
        window.open(result.url, '_blank');
      }

      toast({
        title: "Visualização aberta",
        description: `O arquivo ${fileName} foi aberto em uma nova aba.`,
      });
    } catch (error) {
      toast({
        title: "Erro ao visualizar",
        description: "Não foi possível visualizar o arquivo.",
        variant: "destructive"
      });
    }
  };

  const handleDelete = (file: any) => {
    setFileToDelete(file);
    setDeleteDialogOpen(true);
  };

  const confirmarExclusao = async () => {
    if (!fileToDelete) return;

    try {
      await deleteFileMutation.mutateAsync(fileToDelete.id);

      toast({
        title: "Documento excluído",
        description: `${fileToDelete.name} foi removido com sucesso.`,
      });

      refetchFiles();
      setDeleteDialogOpen(false);
      setFileToDelete(null);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o documento.",
        variant: "destructive"
      });
    }
  };

  const limparFiltros = () => {
    setBusca("");
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(documentosFiltrados.length / itemsPerPage);
  const paginatedDocuments = documentosFiltrados.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow container mx-auto px-4 py-20">
        {/* Cabeçalho */}
        <div className="mb-8 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Meus Documentos</h1>
            <p className="text-muted-foreground">
              Visualize e gerencie os documentos que você enviou
            </p>
          </div>
          {/* <Button onClick={() => navigate('/upload-documentos')} size="lg">
            <UploadIcon className="w-4 h-4 mr-2" />
            Novo Upload
          </Button> */}
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total de Documentos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{files.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Documentos Públicos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">
                {files.filter(f => f.visibility === "PUBLIC").length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Documentos Privados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-gray-600">
                {files.filter(f => f.visibility === "PRIVATE").length}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filtros */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Filtros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Buscar</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Busque por nome ou processo..."
                    value={busca}
                    onChange={(e) => {
                      setBusca(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="pl-10"
                  />
                </div>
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
          </CardContent>
        </Card>

        {/* Conteúdo Principal */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : documentosFiltrados.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">Nenhum documento encontrado</h3>
              <p className="text-muted-foreground text-center mb-4">
                {busca
                  ? "Não há documentos que correspondam à busca."
                  : "Você ainda não enviou nenhum documento."}
              </p>
              {!busca && (
                <Button onClick={() => navigate('/upload-documentos')}>
                  <UploadIcon className="w-4 h-4 mr-2" />
                  Enviar Documento
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Tabela Desktop */}
            <div className="hidden md:block border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome do Arquivo</TableHead>
                    <TableHead>Processo</TableHead>
                    <TableHead>Tamanho</TableHead>
                    <TableHead>Visibilidade</TableHead>
                    <TableHead>Data de Upload</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedDocuments.map((file) => (
                    <TableRow key={file.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-muted-foreground" />
                          {file.name}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {getProcessName(file.processId)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatarTamanho(file.size)}
                      </TableCell>
                      <TableCell>
                        {getVisibilityBadge(file.visibility)}
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {formatarData(file.createdAt)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleView(file.id, file.name)}
                            title="Visualizar"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(file.id, file.name)}
                            title="Baixar"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(file)}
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
              {paginatedDocuments.map((file) => (
                <Card key={file.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          {file.name}
                        </CardTitle>
                        <CardDescription className="text-sm mt-1">
                          {getProcessName(file.processId)}
                        </CardDescription>
                      </div>
                      {getVisibilityBadge(file.visibility)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Tamanho:</span>{" "}
                      {formatarTamanho(file.size)}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Upload:</span>{" "}
                      {formatarData(file.createdAt)}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleView(file.id, file.name)}
                        className="flex-1"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Visualizar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(file.id, file.name)}
                        className="flex-1"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Baixar
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(file)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Paginação */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>

                <span className="text-sm">
                  Página {currentPage} de {totalPages}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}

            {/* Contador de resultados */}
            <div className="mt-4 text-sm text-muted-foreground text-center">
              Mostrando {paginatedDocuments.length} de {documentosFiltrados.length} documento(s)
            </div>
          </>
        )}
      </main>

      <Footer />

      {/* Modal de Exclusão */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir o documento "{fileToDelete?.name}"? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleteFileMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={confirmarExclusao}
              disabled={deleteFileMutation.isPending}
            >
              {deleteFileMutation.isPending && (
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

export default MeusDocumentos;
