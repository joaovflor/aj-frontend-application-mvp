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
  Check,
  X,
  Eye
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
import { useFiles, useDownloadFile, useUpdateFileVisibility, useUpdateFileStatus } from "@/hooks/useFiles";
import type { File as APIFile } from "@/integrations/api/types";
import { Badge } from "@/components/ui/badge";

const AdminDocumentosPendentes = () => {
  const { toast } = useToast();

  // Estados
  const [currentPage, setCurrentPage] = useState(1);
  const [busca, setBusca] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<APIFile | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [notas, setNotas] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  // Hooks da API
  const { data: filesData, isLoading, refetch } = useFiles(undefined, 0, 100);
  const downloadFileMutation = useDownloadFile();
  const updateVisibilityMutation = useUpdateFileVisibility(selectedFile?.id || "");
  const updateStatusMutation = useUpdateFileStatus();

  const arquivos: APIFile[] = useMemo(() => {
    const allFiles = filesData?.content || [];
    // Filtra apenas arquivos que não estão aprovados ou rejeitados explicitamente
    // Ou que estão como UPLOADED (aguardando revisão)
    return allFiles.filter(f => !f.status || f.status === 'UPLOADED' || f.status === 'PENDING');
  }, [filesData]);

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

    // Mantém o filtro do João para mostrar apenas arquivos privados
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

  const handleDownload = async (file: APIFile) => {
    try {
      const data = await downloadFileMutation.mutateAsync(file.id);
      const link = document.createElement('a');
      link.href = data.url;
      link.download = data.filename || file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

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

  const handleRevisar = async (file: APIFile) => {
    setSelectedFile(file);
    setDialogOpen(true);
    setNotas("");
    setPreviewUrl(null);
    setIsLoadingPreview(true);

    try {
      const data = await downloadFileMutation.mutateAsync(file.id);
      setPreviewUrl(data.url);
    } catch (error) {
      console.error("Erro ao carregar preview:", error);
    } finally {
      setIsLoadingPreview(false);
    }
  };

  const handleAprovar = async () => {
    if (!selectedFile) return;

    try {
      // Combina a lógica do João (visibilidade) com a minha (status)
      await Promise.all([
        updateVisibilityMutation.mutateAsync({ visibility: "PUBLIC" }),
        updateStatusMutation.mutateAsync({
          fileId: selectedFile.id,
          status: 'APPROVED'
        })
      ]);

      toast({
        title: "Arquivo aprovado",
        description: `${selectedFile.name} foi aprovado com sucesso.`
      });

      setDialogOpen(false);
      setSelectedFile(null);
      refetch();
    } catch (error) {
      toast({
        title: "Erro ao aprovar",
        description: "Não foi possível aprovar o arquivo.",
        variant: "destructive"
      });
    }
  };

  const handleRecusar = async () => {
    if (!selectedFile) return;

    try {
      await updateStatusMutation.mutateAsync({
        fileId: selectedFile.id,
        status: 'REJECTED'
      });

      toast({
        title: "Arquivo rejeitado",
        description: `${selectedFile.name} foi rejeitado.`
      });

      setDialogOpen(false);
      setSelectedFile(null);
      refetch();
    } catch (error) {
      toast({
        title: "Erro ao rejeitar",
        description: "Não foi possível rejeitar o arquivo.",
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
                                title="Download"
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => handleRevisar(file)}
                                className="bg-primary hover:bg-primary/90"
                              >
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
              </>
            )}
          </div>
        </main>
      </div>

      {/* Modal de Revisão */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Revisar Arquivo</DialogTitle>
          </DialogHeader>

          {selectedFile && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-y-auto py-4">
              {/* Lado Esquerdo: Detalhes e Notas */}
              <div className="space-y-4">
                <div className="bg-muted p-4 rounded-lg text-sm space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-muted-foreground text-xs uppercase font-bold">Arquivo</p>
                      <p className="font-medium truncate" title={selectedFile.name}>{selectedFile.name}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs uppercase font-bold">Tamanho</p>
                      <p className="font-medium">{formatarTamanho(selectedFile.size)}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase font-bold">Data de Envio</p>
                    <p className="font-medium">{formatarData(selectedFile.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase font-bold">ID do Processo</p>
                    <p className="font-mono text-xs bg-white/50 p-1 rounded inline-block">{selectedFile.processId}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notas">Notas da Revisão</Label>
                  <Textarea
                    id="notas"
                    placeholder="Adicione observações ou motivos para aprovação/rejeição..."
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    rows={4}
                    className="resize-none"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    * Estas notas ficam registradas no histórico do documento.
                  </p>
                </div>

                <div className="pt-4 border-t">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleDownload(selectedFile)}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Original
                  </Button>
                </div>
              </div>

              {/* Lado Direito: Preview */}
              <div className="space-y-2 flex flex-col min-h-[400px]">
                <Label className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Visualização Prévia
                </Label>
                <Card className="flex-1 bg-muted/20 border-dashed overflow-hidden flex items-center justify-center relative">
                  {isLoadingPreview ? (
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      <p className="text-sm text-muted-foreground">Carregando arquivo...</p>
                    </div>
                  ) : previewUrl ? (
                    selectedFile.contentType.startsWith('image/') ? (
                      <img
                        src={previewUrl}
                        alt={selectedFile.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : selectedFile.contentType === 'application/pdf' ? (
                      <iframe
                        src={`${previewUrl}#toolbar=0`}
                        className="w-full h-full border-0"
                        title="PDF Preview"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-4 p-8 text-center">
                        <FileText className="w-16 h-16 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Visualização não disponível</p>
                          <p className="text-sm text-muted-foreground">Este tipo de arquivo ({selectedFile.contentType}) não pode ser visualizado diretamente.</p>
                        </div>
                        <Button variant="outline" onClick={() => window.open(previewUrl, '_blank')}>
                          Abrir em nova guia
                        </Button>
                      </div>
                    )
                  ) : (
                    <div className="text-center p-8">
                      <p className="text-sm text-muted-foreground text-destructive">Falha ao carregar visualização.</p>
                      <Button variant="ghost" size="sm" onClick={() => handleRevisar(selectedFile)} className="mt-2">
                        Tentar novamente
                      </Button>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          )}

          <DialogFooter className="border-t pt-4 mt-2">
            <div className="flex w-full items-center justify-between gap-4">
              <Button
                variant="ghost"
                onClick={() => setDialogOpen(false)}
                disabled={updateStatusMutation.isPending || updateVisibilityMutation.isPending}
              >
                Cancelar
              </Button>

              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  onClick={handleRecusar}
                  disabled={updateStatusMutation.isPending}
                >
                  <X className="w-4 h-4 mr-2" />
                  Recusar
                </Button>
                <Button
                  onClick={handleAprovar}
                  disabled={updateStatusMutation.isPending || updateVisibilityMutation.isPending}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {updateStatusMutation.isPending || updateVisibilityMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Aprovar
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDocumentosPendentes;
