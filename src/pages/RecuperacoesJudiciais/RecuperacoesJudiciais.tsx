import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  FileText,
  Search,
  Loader2,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useProcesses } from "@/hooks/useProcesses";
import { useCompanies } from "@/hooks/useCompanies";

const RecuperacoesJudiciais = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Hooks da API
  const { data: processosData, isLoading: isLoadingProcessos } = useProcesses(user?.companyId || "", 0, 100);
  const { data: companiesData, isLoading: isLoadingCompanies } = useCompanies(0, 100);

  const isLoading = isLoadingProcessos || isLoadingCompanies;

  const processos = processosData?.content || [];
  const companies = companiesData?.content || [];

  const getCompanyName = (companyId: string) => {
    const company = companies.find(c => c.id === companyId);
    return company ? company.name : "N/A";
  };

  const [busca, setBusca] = useState("");
  const [filtroId, setFiltroId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 20;

  // Filtrar processos
  const processosFiltrados = useMemo(() => {
    let filtered = [...processos];

    if (busca) {
      const searchLower = busca.toLowerCase();
      filtered = filtered.filter(p => {
        const processMatch = p.processNumber.toLowerCase().includes(searchLower);
        const companyName = getCompanyName(p.companyId).toLowerCase();
        const companyMatch = companyName.includes(searchLower);

        return processMatch || companyMatch;
      });
    }

    if (filtroId) {
      filtered = filtered.filter(p => p.id === filtroId);
    }

    return filtered;
  }, [processos, busca, filtroId, companies]);

  const formatarData = (dataISO: string | undefined) => {
    if (!dataISO) return "N/A";
    const data = new Date(dataISO);

    if (isNaN(data.getTime())) {
      // Tentar tratar como timestamp se falhar
      const timestamp = Number(dataISO);
      if (!isNaN(timestamp)) {
        const dateFromTimestamp = new Date(timestamp);
        return dateFromTimestamp.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        });
      }
      return "Data Inválida";
    }

    return data.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const limparFiltros = () => {
    setBusca("");
    setFiltroId("");
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(processosFiltrados.length / itemsPerPage);
  const paginatedProcessos = processosFiltrados.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow container mx-auto px-4 py-20">
        {/* Cabeçalho */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Recuperações Judiciais</h1>
          <p className="text-muted-foreground">
            Acompanhe seus processos de recuperação judicial
          </p>
        </div>

        {/* Filtros */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Filtros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Buscar Processo</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Busque por número ou nome da empresa..."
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
        ) : processosFiltrados.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">Nenhum processo encontrado</h3>
              <p className="text-muted-foreground text-center">
                {busca || filtroId
                  ? "Não há processos que correspondam aos filtros selecionados."
                  : "Você não possui processos associados."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Tabela */}
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número do Processo</TableHead>
                    <TableHead>Empresa</TableHead>
                    <TableHead>Data de Abertura</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedProcessos.map((processo) => (
                    <TableRow key={processo.id} className="hover:bg-muted/50">
                      <TableCell className="font-mono">
                        {processo.processNumber}
                      </TableCell>
                      <TableCell>
                        {getCompanyName(processo.companyId)}
                      </TableCell>
                      <TableCell>
                        {formatarData(processo.openDate || (processo as any).createdAt)}
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Ativo
                        </span>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/processo/${processo.id}`)}
                        >
                          Visualizar
                        </Button>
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

            {/* Contador de resultados */}
            <div className="mt-4 text-sm text-muted-foreground text-center">
              Mostrando {paginatedProcessos.length} de {processosFiltrados.length} processo(s)
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default RecuperacoesJudiciais;
