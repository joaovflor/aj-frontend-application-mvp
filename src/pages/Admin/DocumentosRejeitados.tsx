import { useState, useMemo } from "react";
import Header from "@/components/Header";
import { AdminSidebar } from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
  Loader2,
  XCircle,
  Calendar,
  RotateCcw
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
import { useFiles, useDownloadFile } from "@/hooks/useFiles";
import type { File as APIFile } from "@/integrations/api/types";

const AdminDocumentosRejeitados = () => {
  const { toast } = useToast();

  // Hooks da API - filtrar apenas arquivos rejeitados
  const { data: filesData, isLoading } = useFiles(undefined, 0, 100);
  const downloadFileMutation = useDownloadFile();

  // Filtrar apenas arquivos rejeitados (status = REJECTED ou similar)
  const arquivosRejeitados = useMemo(() => {
    const arquivos: APIFile[] = filesData?.content || [];
    // TODO: Filtrar por status quando o backend implementar
    // return arquivos.filter(file => file.status === 'REJECTED');
    return [];
  }, [filesData]);

  const [currentPage, setCurrentPage] = useState(1);
  const [busca, setBusca] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<APIFile | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reanaliseDialogOpen, setReanaliseDialogOpen] = useState(false);

  const itemsPerPage = 20;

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

  const arquivosFiltrados = useMemo(() => {
    let filtered = [...arquivosRejeitados];

    if (busca) {
      const searchLower = busca.toLowerCase();
      filtered = filtered.filter(file =>
        file.name.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [arquivosRejeitados, busca]);

  const totalPages = Math.ceil(arquivosFiltrados.length / itemsPerPage);
  const paginatedFiles = arquivosFiltrados.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDownload = async (file: APIFile) => {
    try {
      await downloadFileMutation.mutateAsync(file.id);
      toast({
        title: "Download iniciado",
        description: `${file.name} está sendo baixado.`
      });
    } catch (error) {
      toast({
        title: "Erro ao baixar arquivo",
        description: "Não foi possível baixar o arquivo.",
        variant: "destructive"
      });
    }
  };

  const handleVerDetalhes = (file: APIFile) => {
    setSelectedFile(file);
    setDialogOpen(true);
  };

  const handleSolicitarReanalise = (file: APIFile) => {
    setSelectedFile(file);
    setReanaliseDialogOpen(true);
  };

  const confirmarReanalise = async () => {
    if (!selectedFile) return;

    // TODO: Implementar chamada à API para solicitar reanálise
    toast({
      title: "Reanálise solicitada",
      description: `${selectedFile.name} foi enviado para reanálise.`
    });

    setReanaliseDialogOpen(false);
    setSelectedFile(null);
  };

  return (
    <div className="flex h-screen">
      <AdminSidebar />

      <div className="flex-1 flex flex-col">
        <Header />

        <main className="flex-1 overflow-auto bg-muted/30 pt-20">
          <div className="container mx-auto px-4 py-8 md:pl-24">
            {/* Cabeçalho */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-2xl md:text-3xl font-bold">Documentos Rejeitados</h1>
                <Badge variant="destructive">
                  <XCircle className="w-3 h-3 mr-1" />
                  Rejeitados
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm md:text-base">
                Arquivos que foram analisados e rejeitados
              </p>
            </div>

            {/* Estatísticas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Rejeitados
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-red-600">{arquivosRejeitados.length}</p>
                </CardContent>
              </Card>
            </div>

            {/* Busca */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Buscar Arquivo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Nome do arquivo..."
                    value={busca}
                    onChange={(e) => {
                      setBusca(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="pl-10"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Conteúdo Principal */}
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : arquivosFiltrados.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <XCircle className="w-16 h-16 text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Nenhum arquivo encontrado</h3>
                  <p className="text-muted-foreground text-center">
                    {busca
                      ? "Nenhum arquivo corresponde à sua busca."
                      : "Não há arquivos rejeitados."}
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
                        <TableHead>Nome do Arquivo</TableHead>
                        <TableHead>Data de Rejeição</TableHead>
                        <TableHead>Tamanho</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedFiles.map((file) => (
                        <TableRow key={file.id} className="hover:bg-muted/50">
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-red-600 flex-shrink-0" />
                              <span className="truncate">{file.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              {formatarData(file.createdAt)}
                            </div>
                          </TableCell>
                          <TableCell>
                            {formatarTamanho(file.size)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="destructive">
                              <XCircle className="w-3 h-3 mr-1" />
                              Rejeitado
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleVerDetalhes(file)}
                              >
                                Ver Detalhes
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleSolicitarReanalise(file)}
                              >
                                <RotateCcw className="w-4 h-4 mr-1" />
                                Reanalisar
                              </Button>
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => handleDownload(file)}
                              >
                                <Download className="w-4 h-4 mr-1" />
                                Baixar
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
                  {paginatedFiles.map((file) => (
                    <Card key={file.id}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-base flex items-center gap-2">
                              <FileText className="w-4 h-4 text-red-600" />
                              {file.name}
                            </CardTitle>
                          </div>
                          <Badge variant="destructive">
                            <XCircle className="w-3 h-3 mr-1" />
                            Rejeitado
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Data de Rejeição:</span>{" "}
                          {formatarData(file.createdAt)}
                        </div>
                        <div>
                          <span className="text-muted-foreground">Tamanho:</span>{" "}
                          {formatarTamanho(file.size)}
                        </div>

                        <div className="flex flex-col gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleVerDetalhes(file)}
                            className="w-full"
                          >
                            Ver Detalhes
                          </Button>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleSolicitarReanalise(file)}
                              className="flex-1"
                            >
                              <RotateCcw className="w-4 h-4 mr-1" />
                              Reanalisar
                            </Button>
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleDownload(file)}
                              className="flex-1"
                            >
                              <Download className="w-4 h-4 mr-1" />
                              Baixar
                            </Button>
                          </div>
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

                {/* Contador */}
                <div className="mt-4 text-sm text-muted-foreground text-center">
                  Mostrando {paginatedFiles.length} de {arquivosFiltrados.length} arquivo(s)
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      {/* Modal de Detalhes */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Detalhes do Arquivo</DialogTitle>
          </DialogHeader>

          {selectedFile && (
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-lg space-y-3">
                <div>
                  <p className="text-muted-foreground text-xs mb-1">Nome do Arquivo</p>
                  <p className="font-medium">{selectedFile.name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">Data de Rejeição</p>
                  <p className="font-medium">{formatarData(selectedFile.createdAt)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">Tamanho</p>
                  <p className="font-medium">{formatarTamanho(selectedFile.size)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">Status</p>
                  <Badge variant="destructive">
                    <XCircle className="w-3 h-3 mr-1" />
                    Rejeitado
                  </Badge>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">Motivo da Rejeição</p>
                  <p className="text-sm bg-red-50 p-2 rounded border border-red-200">
                    {/* TODO: Buscar motivo da rejeição do backend */}
                    Arquivo não atende aos critérios de validação.
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleSolicitarReanalise(selectedFile)}
                  className="flex-1"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reanalisar
                </Button>
                <Button
                  onClick={() => handleDownload(selectedFile)}
                  className="flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Baixar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmação de Reanálise */}
      <Dialog open={reanaliseDialogOpen} onOpenChange={setReanaliseDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Solicitar Reanálise</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja enviar {selectedFile?.name} para reanálise? O arquivo será movido para documentos pendentes.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReanaliseDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={confirmarReanalise}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Confirmar Reanálise
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDocumentosRejeitados;
