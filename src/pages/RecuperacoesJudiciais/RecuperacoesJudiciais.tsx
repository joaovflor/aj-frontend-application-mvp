import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Upload, 
  FileText, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Clock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Tipos de dados
type StatusDocumento = "pendente" | "aprovado" | "rejeitado";

interface Documento {
  id: string;
  nomeArquivo: string;
  processoNumero: string;
  processoEmpresa: string;
  tipoDocumento: string;
  dataEnvio: string;
  status: StatusDocumento;
  motivoRejeicao?: string;
}

// Dados mocados
const MOCK_DOCUMENTOS: Documento[] = [
  {
    id: "1",
    nomeArquivo: "habilitacao_credito_empresa_a.pdf",
    processoNumero: "0001234-56.2023.8.19.0001",
    processoEmpresa: "Empresa A Ltda",
    tipoDocumento: "Habilitação de Crédito",
    dataEnvio: "2024-12-01T10:30:00",
    status: "aprovado"
  },
  {
    id: "2",
    nomeArquivo: "procuracao_empresa_b.pdf",
    processoNumero: "0009876-54.2023.8.19.0001",
    processoEmpresa: "Empresa B S/A",
    tipoDocumento: "Procuração",
    dataEnvio: "2024-12-01T14:15:00",
    status: "pendente"
  },
  {
    id: "3",
    nomeArquivo: "contestacao_plano_recuperacao.pdf",
    processoNumero: "0001234-56.2023.8.19.0001",
    processoEmpresa: "Empresa A Ltda",
    tipoDocumento: "Contestação",
    dataEnvio: "2024-11-30T09:45:00",
    status: "rejeitado",
    motivoRejeicao: "Documento ilegível. Por favor, envie uma cópia com melhor qualidade."
  },
  {
    id: "4",
    nomeArquivo: "declaracao_credito_adicional.pdf",
    processoNumero: "0005555-12.2023.8.19.0001",
    processoEmpresa: "Empresa C Comércio",
    tipoDocumento: "Outros",
    dataEnvio: "2024-11-29T16:20:00",
    status: "aprovado"
  },
  {
    id: "5",
    nomeArquivo: "habilitacao_credito_empresa_b.pdf",
    processoNumero: "0009876-54.2023.8.19.0001",
    processoEmpresa: "Empresa B S/A",
    tipoDocumento: "Habilitação de Crédito",
    dataEnvio: "2024-11-28T11:00:00",
    status: "aprovado"
  },
  {
    id: "6",
    nomeArquivo: "comprovante_credito.pdf",
    processoNumero: "0003333-78.2023.8.19.0001",
    processoEmpresa: "Empresa D Indústria",
    tipoDocumento: "Habilitação de Crédito",
    dataEnvio: "2024-11-27T13:30:00",
    status: "pendente"
  },
  {
    id: "7",
    nomeArquivo: "procuracao_atualizada.pdf",
    processoNumero: "0001234-56.2023.8.19.0001",
    processoEmpresa: "Empresa A Ltda",
    tipoDocumento: "Procuração",
    dataEnvio: "2024-11-26T15:45:00",
    status: "rejeitado",
    motivoRejeicao: "Procuração sem reconhecimento de firma em cartório."
  },
  {
    id: "8",
    nomeArquivo: "manifestacao_assembleia.pdf",
    processoNumero: "0005555-12.2023.8.19.0001",
    processoEmpresa: "Empresa C Comércio",
    tipoDocumento: "Outros",
    dataEnvio: "2024-11-25T10:15:00",
    status: "aprovado"
  },
  {
    id: "9",
    nomeArquivo: "documentos_complementares.pdf",
    processoNumero: "0003333-78.2023.8.19.0001",
    processoEmpresa: "Empresa D Indústria",
    tipoDocumento: "Outros",
    dataEnvio: "2024-11-24T14:00:00",
    status: "pendente"
  },
  {
    id: "10",
    nomeArquivo: "habilitacao_credito_retificada.pdf",
    processoNumero: "0009876-54.2023.8.19.0001",
    processoEmpresa: "Empresa B S/A",
    tipoDocumento: "Habilitação de Crédito",
    dataEnvio: "2024-11-23T09:30:00",
    status: "aprovado"
  }
];

const TIPOS_DOCUMENTO = [
  "Habilitação de Crédito",
  "Procuração",
  "Contestação",
  "Outros"
];

// Função para buscar documentos (preparada para API)
const fetchDocumentos = async (
  page: number = 1,
  limit: number = 20,
  status?: string,
  processoId?: string
): Promise<{ documentos: Documento[]; total: number }> => {
  
  // TODO: Descomentar quando o endpoint estiver disponível
  /*
  try {
    const token = localStorage.getItem('auth_token');
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(status && { status }),
      ...(processoId && { processoId })
    });

    const response = await fetch(`/api/credores/documentos?${queryParams}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Erro ao buscar documentos');
    }

    const data = await response.json();
    return {
      documentos: data.documentos,
      total: data.total
    };
  } catch (error) {
    console.error('Erro ao buscar documentos:', error);
    throw error;
  }
  */

  // Usando dados mocados
  await new Promise(resolve => setTimeout(resolve, 500)); // Simula delay da API
  
  let filteredDocs = [...MOCK_DOCUMENTOS];
  
  if (status) {
    filteredDocs = filteredDocs.filter(doc => doc.status === status);
  }
  
  if (processoId) {
    filteredDocs = filteredDocs.filter(doc => doc.processoNumero === processoId);
  }

  // Ordenar por data (mais recentes primeiro)
  filteredDocs.sort((a, b) => new Date(b.dataEnvio).getTime() - new Date(a.dataEnvio).getTime());

  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedDocs = filteredDocs.slice(startIndex, endIndex);

  return {
    documentos: paginatedDocs,
    total: filteredDocs.length
  };
};

const RecuperacoesJudiciais = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalDocumentos, setTotalDocumentos] = useState(0);
  const [filtroStatus, setFiltroStatus] = useState<string>("todos");
  const [filtroTipo, setFiltroTipo] = useState<string>("todos");
  const [filtroProcesso, setFiltroProcesso] = useState<string>("todos");
  
  const itemsPerPage = 20;

  // Carregar documentos
  useEffect(() => {
    loadDocumentos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, filtroStatus]);

  const loadDocumentos = async () => {
    setLoading(true);
    try {
      const { documentos: docs, total } = await fetchDocumentos(
        currentPage,
        itemsPerPage,
        filtroStatus === "todos" ? undefined : filtroStatus
      );
      setDocumentos(docs);
      setTotalDocumentos(total);
    } catch (error) {
      toast({
        title: "Erro ao carregar documentos",
        description: "Não foi possível carregar a lista de documentos. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Aplicar filtros locais (tipo e processo)
  const documentosFiltrados = useMemo(() => {
    let filtered = [...documentos];

    if (filtroTipo && filtroTipo !== "todos") {
      filtered = filtered.filter(doc => doc.tipoDocumento === filtroTipo);
    }

    if (filtroProcesso && filtroProcesso !== "todos") {
      filtered = filtered.filter(doc => 
        doc.processoNumero.includes(filtroProcesso) || 
        doc.processoEmpresa.toLowerCase().includes(filtroProcesso.toLowerCase())
      );
    }

    return filtered;
  }, [documentos, filtroTipo, filtroProcesso]);

  // Obter lista única de processos para o filtro
  const processosUnicos = useMemo(() => {
    const processos = new Map();
    MOCK_DOCUMENTOS.forEach(doc => {
      if (!processos.has(doc.processoNumero)) {
        processos.set(doc.processoNumero, {
          numero: doc.processoNumero,
          empresa: doc.processoEmpresa
        });
      }
    });
    return Array.from(processos.values());
  }, []);

  // Calcular total de páginas
  const totalPages = Math.ceil(totalDocumentos / itemsPerPage);

  // Funções auxiliares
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

  const getStatusBadge = (status: StatusDocumento) => {
    const variants = {
      pendente: { variant: "secondary" as const, icon: Clock, className: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200", label: "Pendente" },
      aprovado: { variant: "default" as const, icon: CheckCircle2, className: "bg-green-100 text-green-800 hover:bg-green-200", label: "Aprovado" },
      rejeitado: { variant: "destructive" as const, icon: AlertCircle, className: "bg-red-100 text-red-800 hover:bg-red-200", label: "Rejeitado" }
    };

    const config = variants[status];
    const Icon = config.icon;

    return (
      <Badge className={config.className}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const limparFiltros = () => {
    setFiltroStatus("todos");
    setFiltroTipo("todos");
    setFiltroProcesso("todos");
    setCurrentPage(1);
  };

  // Renderização mobile (cards)
  const renderMobileCards = () => (
    <div className="grid gap-4 md:hidden">
      {documentosFiltrados.map((doc) => (
        <Card key={doc.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex justify-between items-start mb-2">
              <CardTitle className="text-sm font-medium flex items-center">
                <FileText className="w-4 h-4 mr-2 text-primary" />
                {doc.nomeArquivo}
              </CardTitle>
              {getStatusBadge(doc.status)}
            </div>
            <CardDescription className="text-xs">
              {doc.processoEmpresa}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-xs text-muted-foreground">Processo</p>
                <p className="text-xs font-mono">{doc.processoNumero}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tipo</p>
                <p className="text-xs">{doc.tipoDocumento}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Data de Envio</p>
              <p className="text-xs">{formatarData(doc.dataEnvio)}</p>
            </div>
            {doc.motivoRejeicao && (
              <Alert variant="destructive" className="mt-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  <strong>Motivo da rejeição:</strong> {doc.motivoRejeicao}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );

  // Renderização desktop (tabela)
  const renderDesktopTable = () => (
    <div className="hidden md:block border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Arquivo</TableHead>
            <TableHead>Processo</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Data de Envio</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Observações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documentosFiltrados.map((doc) => (
            <TableRow key={doc.id} className="hover:bg-muted/50">
              <TableCell className="font-medium">
                <div className="flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-primary" />
                  {doc.nomeArquivo}
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-mono text-sm">{doc.processoNumero}</p>
                  <p className="text-xs text-muted-foreground">{doc.processoEmpresa}</p>
                </div>
              </TableCell>
              <TableCell>{doc.tipoDocumento}</TableCell>
              <TableCell className="text-sm">{formatarData(doc.dataEnvio)}</TableCell>
              <TableCell>{getStatusBadge(doc.status)}</TableCell>
              <TableCell className="max-w-xs">
                {doc.motivoRejeicao && (
                  <div className="text-xs text-red-600">
                    {doc.motivoRejeicao}
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 py-20">
        {/* Cabeçalho */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Meus Documentos</h1>
          <p className="text-muted-foreground">
            Acompanhe o status dos documentos enviados para os processos de recuperação judicial
          </p>
        </div>

        {/* Filtros e Ações */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-muted-foreground" />
                <CardTitle className="text-lg">Filtros</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Status</label>
                <Select value={filtroStatus} onValueChange={setFiltroStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    <SelectItem value="pendente">Pendente</SelectItem>
                    <SelectItem value="aprovado">Aprovado</SelectItem>
                    <SelectItem value="rejeitado">Rejeitado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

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
                      <SelectItem key={processo.numero} value={processo.numero}>
                        {processo.numero} - {processo.empresa}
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
              <FileText className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">Nenhum documento encontrado</h3>
              <p className="text-muted-foreground text-center mb-4">
                {(filtroStatus !== "todos" || filtroTipo !== "todos" || filtroProcesso !== "todos")
                  ? "Não há documentos que correspondam aos filtros selecionados."
                  : "Você ainda não enviou nenhum documento."}
              </p>
              <Button onClick={() => navigate("/upload-documentos")}>
                <Upload className="w-4 h-4 mr-2" />
                Enviar Primeiro Documento
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Contador de resultados */}
            <div className="mb-4 text-sm text-muted-foreground">
              Mostrando {documentosFiltrados.length} de {totalDocumentos} documento(s)
            </div>

            {/* Tabela (Desktop) / Cards (Mobile) */}
            {renderDesktopTable()}
            {renderMobileCards()}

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
      </main>

      <Footer />
    </div>
  );
};

export default RecuperacoesJudiciais;
