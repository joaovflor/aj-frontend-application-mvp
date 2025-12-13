import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import { AdminSidebar } from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { 
  FileText, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Search,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

// Tipos de dados
type StatusDocumento = "pendente" | "aprovado" | "rejeitado";

interface Documento {
  id: string;
  nomeArquivo: string;
  processoNumero: string;
  processoEmpresa: string;
  processoId: string;
  tipoDocumento: string;
  dataEnvio: string;
  status: StatusDocumento;
  motivoRejeicao?: string;
  credor: {
    id: string;
    nome: string;
    email: string;
  };
  descricao?: string;
  tamanhoBytes: number;
}

// Dados mocados
const MOCK_DOCUMENTOS: Documento[] = [
  {
    id: "1",
    nomeArquivo: "habilitacao_credito_empresa_a.pdf",
    processoNumero: "0001234-56.2023.8.19.0001",
    processoEmpresa: "Empresa A Ltda",
    processoId: "proc1",
    tipoDocumento: "Habilitação de Crédito",
    dataEnvio: "2024-12-05T10:30:00",
    status: "pendente",
    credor: {
      id: "1",
      nome: "João da Silva",
      email: "joao@email.com"
    },
    descricao: "Documento de habilitação de crédito referente ao período 2023",
    tamanhoBytes: 524288
  },
  {
    id: "2",
    nomeArquivo: "procuracao_empresa_b.pdf",
    processoNumero: "0009876-54.2023.8.19.0001",
    processoEmpresa: "Empresa B S/A",
    processoId: "proc2",
    tipoDocumento: "Procuração",
    dataEnvio: "2024-12-05T14:15:00",
    status: "pendente",
    credor: {
      id: "2",
      nome: "Maria Santos",
      email: "maria@email.com"
    },
    descricao: "Procuração com reconhecimento de firma",
    tamanhoBytes: 312576
  },
  {
    id: "3",
    nomeArquivo: "contestacao_plano_recuperacao.pdf",
    processoNumero: "0001234-56.2023.8.19.0001",
    processoEmpresa: "Empresa A Ltda",
    processoId: "proc1",
    tipoDocumento: "Contestação",
    dataEnvio: "2024-12-04T09:45:00",
    status: "pendente",
    credor: {
      id: "3",
      nome: "Carlos Oliveira",
      email: "carlos@email.com"
    },
    tamanhoBytes: 1048576
  },
  {
    id: "4",
    nomeArquivo: "declaracao_credito_adicional.pdf",
    processoNumero: "0005555-12.2023.8.19.0001",
    processoEmpresa: "Empresa C Comércio",
    processoId: "proc3",
    tipoDocumento: "Outros",
    dataEnvio: "2024-12-03T16:20:00",
    status: "pendente",
    credor: {
      id: "1",
      nome: "João da Silva",
      email: "joao@email.com"
    },
    descricao: "Declaração de crédito adicional não previsto inicialmente",
    tamanhoBytes: 256789
  },
  {
    id: "5",
    nomeArquivo: "comprovante_credito.pdf",
    processoNumero: "0003333-78.2023.8.19.0001",
    processoEmpresa: "Empresa D Indústria",
    processoId: "proc4",
    tipoDocumento: "Habilitação de Crédito",
    dataEnvio: "2024-12-02T13:30:00",
    status: "pendente",
    credor: {
      id: "4",
      nome: "Ana Paula",
      email: "ana@email.com"
    },
    tamanhoBytes: 789456
  },
];

const TIPOS_DOCUMENTO = [
  "Habilitação de Crédito",
  "Procuração",
  "Contestação",
  "Outros"
];

const AdminDocumentosPendentes = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalDocumentos, setTotalDocumentos] = useState(0);
  
  // Filtros
  const [filtroTipo, setFiltroTipo] = useState<string>("todos");
  const [filtroProcesso, setFiltroProcesso] = useState<string>("todos");
  const [filtroCredor, setFiltroCredor] = useState<string>("todos");
  const [busca, setBusca] = useState<string>("");
  
  // Modal de aprovação/rejeição
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<"aprovar" | "rejeitar">("aprovar");
  const [selectedDoc, setSelectedDoc] = useState<Documento | null>(null);
  const [motivoRejeicao, setMotivoRejeicao] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  
  const itemsPerPage = 20;

  useEffect(() => {
    loadDocumentos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  const loadDocumentos = async () => {
    setLoading(true);
    try {
      // TODO: Substituir por chamada real à API
      /*
      const token = localStorage.getItem('authToken');
      const response = await fetch(`/api/admin/documentos?status=pendente&page=${currentPage}&limit=${itemsPerPage}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setDocumentos(data.documentos);
      setTotalDocumentos(data.total);
      */
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Filtra apenas pendentes
      const pendentes = MOCK_DOCUMENTOS.filter(doc => doc.status === "pendente");
      
      // Ordena por data (mais antigos primeiro)
      pendentes.sort((a, b) => new Date(a.dataEnvio).getTime() - new Date(b.dataEnvio).getTime());
      
      const startIndex = (currentPage - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      const paginatedDocs = pendentes.slice(startIndex, endIndex);
      
      setDocumentos(paginatedDocs);
      setTotalDocumentos(pendentes.length);
    } catch (error) {
      toast({
        title: "Erro ao carregar documentos",
        description: "Não foi possível carregar a lista de documentos pendentes.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Aplicar filtros e busca
  const documentosFiltrados = useMemo(() => {
    let filtered = [...documentos];

    if (filtroTipo && filtroTipo !== "todos") {
      filtered = filtered.filter(doc => doc.tipoDocumento === filtroTipo);
    }

    if (filtroProcesso && filtroProcesso !== "todos") {
      filtered = filtered.filter(doc => doc.processoId === filtroProcesso);
    }

    if (filtroCredor && filtroCredor !== "todos") {
      filtered = filtered.filter(doc => doc.credor.id === filtroCredor);
    }

    if (busca) {
      const searchLower = busca.toLowerCase();
      filtered = filtered.filter(doc => 
        doc.nomeArquivo.toLowerCase().includes(searchLower) ||
        doc.credor.nome.toLowerCase().includes(searchLower) ||
        doc.credor.email.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [documentos, filtroTipo, filtroProcesso, filtroCredor, busca]);

  // Obter listas únicas para filtros
  const processosUnicos = useMemo(() => {
    const processos = new Map();
    MOCK_DOCUMENTOS.forEach(doc => {
      if (!processos.has(doc.processoId)) {
        processos.set(doc.processoId, {
          id: doc.processoId,
          numero: doc.processoNumero,
          empresa: doc.processoEmpresa
        });
      }
    });
    return Array.from(processos.values());
  }, []);

  const credoresUnicos = useMemo(() => {
    const credores = new Map();
    MOCK_DOCUMENTOS.forEach(doc => {
      if (!credores.has(doc.credor.id)) {
        credores.set(doc.credor.id, doc.credor);
      }
    });
    return Array.from(credores.values());
  }, []);

  const totalPages = Math.ceil(totalDocumentos / itemsPerPage);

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

  const limparFiltros = () => {
    setFiltroTipo("todos");
    setFiltroProcesso("todos");
    setFiltroCredor("todos");
    setBusca("");
  };

  const handleAprovar = (doc: Documento) => {
    setSelectedDoc(doc);
    setDialogType("aprovar");
    setDialogOpen(true);
  };

  const handleRejeitar = (doc: Documento) => {
    setSelectedDoc(doc);
    setDialogType("rejeitar");
    setMotivoRejeicao("");
    setDialogOpen(true);
  };

  const confirmarAcao = async () => {
    if (!selectedDoc) return;

    if (dialogType === "rejeitar" && !motivoRejeicao.trim()) {
      toast({
        title: "Motivo obrigatório",
        description: "Por favor, informe o motivo da rejeição.",
        variant: "destructive"
      });
      return;
    }

    setActionLoading(true);

    try {
      // TODO: Substituir por chamada real à API
      /*
      const token = localStorage.getItem('authToken');
      const endpoint = dialogType === "aprovar" 
        ? `/api/admin/documentos/${selectedDoc.id}/aprovar`
        : `/api/admin/documentos/${selectedDoc.id}/rejeitar`;
      
      const response = await fetch(endpoint, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: dialogType === "rejeitar" ? JSON.stringify({ motivo: motivoRejeicao }) : undefined
      });

      if (!response.ok) throw new Error('Erro ao processar ação');
      */

      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: dialogType === "aprovar" ? "Documento aprovado!" : "Documento rejeitado",
        description: dialogType === "aprovar" 
          ? "O documento foi aprovado e está disponível na área pública."
          : "O credor será notificado sobre a rejeição por email.",
      });

      // Remove o documento da lista
      setDocumentos(prev => prev.filter(doc => doc.id !== selectedDoc.id));
      setTotalDocumentos(prev => prev - 1);
      
      setDialogOpen(false);
      setSelectedDoc(null);
      setMotivoRejeicao("");
    } catch (error) {
      toast({
        title: "Erro ao processar",
        description: "Não foi possível processar a ação. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDownload = (doc: Documento) => {
    toast({
      title: "Download iniciado",
      description: `Baixando ${doc.nomeArquivo}...`,
    });
    // TODO: Implementar download real do arquivo
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <AdminSidebar />
      
      <main className="ml-24 pt-24 pr-8 pb-8">
        <div className="max-w-7xl mx-auto">
        {/* Cabeçalho */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Documentos Pendentes de Validação</h1>
          <p className="text-muted-foreground">
            Revise e valide documentos enviados por credores
          </p>
          
          {/* Contador */}
          <div className="mt-4 inline-flex items-center gap-2 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 px-4 py-2 rounded-lg">
            <Clock className="w-5 h-5" />
            <span className="font-semibold">{documentosFiltrados.length} documento(s) pendente(s)</span>
          </div>
        </div>

        {/* Busca e Filtros */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-muted-foreground" />
              <CardTitle className="text-lg">Filtros e Busca</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Busca */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome do arquivo ou credor..."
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Tipo de Documento</label>
                <Select value={filtroTipo} onValueChange={setFiltroTipo}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    {TIPOS_DOCUMENTO.map(tipo => (
                      <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Processo</label>
                <Select value={filtroProcesso} onValueChange={setFiltroProcesso}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    {processosUnicos.map(processo => (
                      <SelectItem key={processo.id} value={processo.id}>
                        {processo.numero}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Credor</label>
                <Select value={filtroCredor} onValueChange={setFiltroCredor}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    {credoresUnicos.map(credor => (
                      <SelectItem key={credor.id} value={credor.id}>
                        {credor.nome}
                      </SelectItem>
                    ))}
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
          </CardContent>
        </Card>

        {/* Lista de Documentos */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : documentosFiltrados.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Nenhum documento pendente</h3>
              <p className="text-muted-foreground text-center">
                Não há documentos aguardando validação no momento.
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
                    <TableHead>Arquivo</TableHead>
                    <TableHead>Credor</TableHead>
                    <TableHead>Processo</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Data de Envio</TableHead>
                    <TableHead>Tamanho</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documentosFiltrados.map((doc) => (
                    <TableRow key={doc.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="truncate">{doc.nomeArquivo}</p>
                            {doc.descricao && (
                              <p className="text-xs text-muted-foreground truncate">{doc.descricao}</p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{doc.credor.nome}</p>
                          <p className="text-xs text-muted-foreground">{doc.credor.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-mono text-sm">{doc.processoNumero}</p>
                          <p className="text-xs text-muted-foreground">{doc.processoEmpresa}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{doc.tipoDocumento}</TableCell>
                      <TableCell className="text-sm">{formatarData(doc.dataEnvio)}</TableCell>
                      <TableCell className="text-sm">{formatarTamanho(doc.tamanhoBytes)}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(doc)}
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleAprovar(doc)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            Aprovar
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRejeitar(doc)}
                          >
                            <AlertCircle className="w-4 h-4 mr-1" />
                            Rejeitar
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
              {documentosFiltrados.map((doc) => (
                <Card key={doc.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <CardTitle className="text-sm font-medium flex items-center">
                        <FileText className="w-4 h-4 mr-2 text-primary flex-shrink-0" />
                        <span className="break-all">{doc.nomeArquivo}</span>
                      </CardTitle>
                    </div>
                    <CardDescription className="text-xs">
                      {doc.credor.nome} • {doc.credor.email}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-muted-foreground">Processo</p>
                        <p className="font-mono">{doc.processoNumero}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Tipo</p>
                        <p>{doc.tipoDocumento}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Data</p>
                        <p>{formatarData(doc.dataEnvio)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Tamanho</p>
                        <p>{formatarTamanho(doc.tamanhoBytes)}</p>
                      </div>
                    </div>
                    
                    {doc.descricao && (
                      <div className="text-xs">
                        <p className="text-muted-foreground mb-1">Descrição</p>
                        <p className="text-foreground">{doc.descricao}</p>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(doc)}
                        className="flex-1"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Download
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleAprovar(doc)}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-1" />
                        Aprovar
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleRejeitar(doc)}
                        className="flex-1"
                      >
                        <AlertCircle className="w-4 h-4 mr-1" />
                        Rejeitar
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
          </>
        )}
        </div>
      </main>

      {/* Modal de Confirmação */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogType === "aprovar" ? "Aprovar Documento" : "Rejeitar Documento"}
            </DialogTitle>
            <DialogDescription>
              {dialogType === "aprovar" 
                ? "Tem certeza que deseja aprovar este documento? Ele será publicado na área pública do processo."
                : "Informe o motivo da rejeição. O credor será notificado por email."}
            </DialogDescription>
          </DialogHeader>

          {selectedDoc && (
            <div className="space-y-4">
              <div className="bg-muted p-3 rounded-lg text-sm space-y-1">
                <p><strong>Arquivo:</strong> {selectedDoc.nomeArquivo}</p>
                <p><strong>Credor:</strong> {selectedDoc.credor.nome}</p>
                <p><strong>Processo:</strong> {selectedDoc.processoNumero}</p>
              </div>

              {dialogType === "rejeitar" && (
                <div className="space-y-2">
                  <Label htmlFor="motivo">
                    Motivo da Rejeição <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="motivo"
                    placeholder="Ex: Documento ilegível, falta reconhecimento de firma, etc."
                    value={motivoRejeicao}
                    onChange={(e) => setMotivoRejeicao(e.target.value)}
                    rows={4}
                    maxLength={500}
                  />
                  <p className="text-xs text-muted-foreground text-right">
                    {motivoRejeicao.length}/500
                  </p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={actionLoading}
            >
              Cancelar
            </Button>
            <Button
              variant={dialogType === "aprovar" ? "default" : "destructive"}
              onClick={confirmarAcao}
              disabled={actionLoading}
            >
              {actionLoading ? "Processando..." : dialogType === "aprovar" ? "Confirmar Aprovação" : "Confirmar Rejeição"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDocumentosPendentes;
