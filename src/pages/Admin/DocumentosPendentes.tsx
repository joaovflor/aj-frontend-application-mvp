import { useState, useMemo } from "react";
import Header from "@/components/Header";
import { AdminSidebar } from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { 
  FileText, 
  ChevronLeft, 
  ChevronRight,
  Download,
  Search,
  Loader2,
  ExternalLink
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useFiles, useDownloadFile, useUpdateFileVisibility } from "@/hooks/useFiles";
import type { File as APIFile } from "@/integrations/api/types";

const AdminDocumentosPendentes = () => {
  const { toast } = useToast();
  
  // Estados
  const [currentPage, setCurrentPage] = useState(1);
  const [busca, setBusca] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<APIFile | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  
  // Hooks da API
  const { data: filesData, isLoading } = useFiles(undefined, 0, 100);
  const downloadFileMutation = useDownloadFile();
  const updateVisibilityMutation = useUpdateFileVisibility(selectedFile?.id || "");
  
  const arquivos: APIFile[] = filesData?.content || [];
  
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
    let filtered = [...arquivos];

    filtered = filtered.filter(file => file.visibility === "PRIVATE");

    if (busca) {
      const searchLower = busca.toLowerCase();
      filtered = filtered.filter(file => 
        file.name.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [arquivos, busca]);

  const totalPages = Math.ceil(arquivosFiltrados.length / itemsPerPage);
  const paginatedFiles = arquivosFiltrados.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDownload = async (file: any) => {
    try {
      await downloadFileMutation.mutateAsync(file.id);
      toast({
        title: "Download iniciado",
        description: `${file.fileName} está sendo baixado.`
      });
    } catch (error) {
      toast({
        title: "Erro ao baixar arquivo",
        description: "Não foi possível baixar o arquivo.",
        variant: "destructive"
      });
    }
  };

  const handleAprovar = async () => {
    if (!selectedFile) return;
    try {
      await updateVisibilityMutation.mutateAsync({ visibility: "PUBLIC" });
      
      toast({
        title: "Arquivo aprovado",
        description: `${selectedFile.name} foi aprovado com sucesso.`
      });
      
      setDialogOpen(false);
      setSelectedFile(null);
    } catch (error) {
      toast({
        title: "Erro ao aprovar arquivo",
        description: "Não foi possível aprovar o arquivo. Tente novamente.",
        variant: "destructive"
      });
    }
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
              <h1 className="text-2xl md:text-3xl font-bold mb-2">Documentos Pendentes</h1>
              <p className="text-muted-foreground text-sm md:text-base">
                Arquivos aguardando validação
              </p>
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
                  <FileText className="w-16 h-16 text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Nenhum arquivo encontrado</h3>
                  <p className="text-muted-foreground text-center">
                    {busca 
                      ? "Nenhum arquivo corresponde à sua busca."
                      : "Não há arquivos pendentes de validação."}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Tabela */}
                <div className="border rounded-lg overflow-hidden bg-white">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nome do Arquivo</TableHead>
                        <TableHead>Data de Envio</TableHead>
                        <TableHead>Tamanho</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedFiles.map((file) => (
                        <TableRow key={file.id} className="hover:bg-muted/50">
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                              <span className="truncate">{file.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {formatarData(file.createdAt)}
                          </TableCell>
                          <TableCell>
                            {formatarTamanho(file.size)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDownload(file)}
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => {
                                  setSelectedFile(file);
                                  setDialogOpen(true);
                                }}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <ExternalLink className="w-4 h-4 mr-1" />
                                Revisar
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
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

      {/* Modal de Revisão */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Revisar Arquivo</DialogTitle>
          </DialogHeader>

          {selectedFile && (
            <div className="space-y-4">
              <div className="bg-muted p-3 rounded-lg text-sm space-y-2">
                <div>
                  <p className="text-muted-foreground text-xs">Nome do Arquivo</p>
                  <p className="font-medium">{selectedFile.name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Data de Envio</p>
                  <p className="font-medium">{formatarData(selectedFile.createdAt)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Tamanho</p>
                  <p className="font-medium">{formatarTamanho(selectedFile.size)}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notas">Notas (opcional)</Label>
                <Textarea
                  id="notas"
                  placeholder="Adicione notas sobre este arquivo..."
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={updateVisibilityMutation.isPending}
            >
              Fechar
            </Button>
            <Button
              onClick={handleAprovar}
              disabled={updateVisibilityMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {updateVisibilityMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Aprovando...
                </>
              ) : (
                "Aprovar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDocumentosPendentes;
