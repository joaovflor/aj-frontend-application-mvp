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
  CheckCircle2,
  Calendar
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFiles, useDownloadFile } from "@/hooks/useFiles";
import type { File as APIFile } from "@/integrations/api/types";

const AdminDocumentosAprovados = () => {
  const { toast } = useToast();

  // Hooks da API - filtrar apenas arquivos aprovados
  const { data: filesData, isLoading } = useFiles(undefined, 0, 100);
  const downloadFileMutation = useDownloadFile();

  // Filtrar apenas arquivos aprovados (status = APPROVED ou similar)
  const arquivosAprovados = useMemo(() => {
    const arquivos: APIFile[] = filesData?.content || [];
    // TODO: Filtrar por status quando o backend implementar
    // return arquivos.filter(file => file.status === 'APPROVED');
    return arquivos;
  }, [filesData]);

  const [currentPage, setCurrentPage] = useState(1);
  const [busca, setBusca] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<APIFile | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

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
    let filtered = [...arquivosAprovados];

    if (busca) {
      const searchLower = busca.toLowerCase();
      filtered = filtered.filter(file =>
        file.name.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [arquivosAprovados, busca]);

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
                <h1 className="text-2xl md:text-3xl font-bold">Documentos Aprovados</h1>
                <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Aprovados
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm md:text-base">
                Arquivos que foram validados e aprovados
              </p>
            </div>

            {/* Estatísticas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Aprovados
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-600">{arquivosAprovados.length}</p>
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
                  <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Nenhum arquivo encontrado</h3>
                  <p className="text-muted-foreground text-center">
                    {busca
                      ? "Nenhum arquivo corresponde à sua busca."
                      : "Não há arquivos aprovados ainda."}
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
                        <TableHead>Data de Aprovação</TableHead>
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
                              <FileText className="w-4 h-4 text-green-600 flex-shrink-0" />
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
                            <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Aprovado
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
                              <FileText className="w-4 h-4 text-green-600" />
                              {file.name}
                            </CardTitle>
                          </div>
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Aprovado
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Data de Aprovação:</span>{" "}
                          {formatarData(file.createdAt)}
                        </div>
                        <div>
                          <span className="text-muted-foreground">Tamanho:</span>{" "}
                          {formatarTamanho(file.size)}
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleVerDetalhes(file)}
                            className="flex-1"
                          >
                            Ver Detalhes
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
                  <p className="text-muted-foreground text-xs mb-1">Data de Aprovação</p>
                  <p className="font-medium">{formatarData(selectedFile.createdAt)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">Tamanho</p>
                  <p className="font-medium">{formatarTamanho(selectedFile.size)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">Status</p>
                  <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Aprovado
                  </Badge>
                </div>
              </div>

              <Button
                onClick={() => handleDownload(selectedFile)}
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                Baixar Arquivo
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDocumentosAprovados;
