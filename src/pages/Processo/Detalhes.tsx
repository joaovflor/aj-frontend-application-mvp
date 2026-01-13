import { useParams, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
    ChevronLeft,
    FileText,
    Calendar,
    Building2,
    Download,
    Loader2,
    Clock
} from "lucide-react";
import { useProcessById } from "@/hooks/useProcesses";
import { usePublicFiles, useDownloadFile } from "@/hooks/useFiles";
import { useCompanyById } from "@/hooks/useCompanies";
import { useToast } from "@/hooks/use-toast";

const DetalhesProcesso = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();

    // Hooks da API - Usando endpoints públicos
    const { data: processo, isLoading: loadingProcesso } = useProcessById(id || "");
    const { data: filesData, isLoading: loadingFiles } = usePublicFiles(id, 0, 100);
    const { data: company, isLoading: loadingCompany } = useCompanyById(processo?.companyId || "");
    const downloadFileMutation = useDownloadFile();

    const arquivos = filesData?.content || [];

    const handleDownload = async (fileId: string, fileName: string) => {
        try {
            const data = await downloadFileMutation.mutateAsync(fileId);

            // Criar link temporário para download
            const link = document.createElement('a');
            link.href = data.url;
            link.download = data.filename || fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

        } catch (error) {
            toast({
                title: "Erro no download",
                description: "Não foi possível baixar o arquivo. Tente novamente.",
                variant: "destructive"
            });
        }
    };

    const formatarData = (dataISO?: string) => {
        if (!dataISO) return "N/A";
        const data = new Date(dataISO);

        if (isNaN(data.getTime())) {
            const timestamp = Number(dataISO);
            if (!isNaN(timestamp)) {
                return new Date(timestamp).toLocaleDateString('pt-BR');
            }
            return "Data Inválida";
        }

        return data.toLocaleDateString('pt-BR');
    };

    if (loadingProcesso) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-grow flex justify-center items-center">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </main>
                <Footer />
            </div>
        );
    }

    if (!processo) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-grow container mx-auto px-4 py-20 flex flex-col items-center justify-center">
                    <FileText className="w-16 h-16 text-muted-foreground mb-4" />
                    <h1 className="text-2xl font-bold mb-2">Processo não encontrado</h1>
                    <Button onClick={() => navigate("/recuperacoes-judiciais")}>
                        Voltar para a lista
                    </Button>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Header />

            <main className="flex-grow container mx-auto px-4 py-20">
                <Button
                    variant="ghost"
                    className="mb-6 pl-0 hover:pl-2 transition-all"
                    onClick={() => navigate("/recuperacoes-judiciais")}
                >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Voltar para processos
                </Button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Detalhes do Processo */}
                    <div className="lg:col-span-2 space-y-6">
                        <div>
                            <h1 className="text-3xl font-bold mb-2 break-all">
                                Processo nº {processo.processNumber}
                            </h1>
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    Ativo
                                </span>

                            </div>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle>Informações Gerais</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Empresa</p>
                                        <div className="flex items-center gap-2">
                                            <Building2 className="w-4 h-4 text-primary" />
                                            <span className="font-medium">
                                                {loadingCompany ? "Carregando..." : (company?.name || "N/A")}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Data de Abertura</p>
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-primary" />
                                            <span className="font-medium">
                                                {formatarData(processo.openDate || (processo as any).createdAt)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span>Documentos do Processo</span>
                                    <span className="text-sm font-normal text-muted-foreground">
                                        {arquivos.length} arquivos encontrados
                                    </span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {loadingFiles ? (
                                    <div className="flex justify-center py-8">
                                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                    </div>
                                ) : arquivos.length === 0 ? (
                                    <div className="text-center py-8 text-muted-foreground">
                                        Nenhum documento anexado a este processo.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {arquivos.map((file) => (
                                            <div
                                                key={file.id}
                                                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                                            >
                                                <div className="flex items-center gap-3 overflow-hidden">
                                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                                        <FileText className="w-5 h-5 text-primary" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-medium truncate">{file.name}</p>
                                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                            <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                                                            <span>•</span>
                                                            <span>{formatarData(file.createdAt)}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDownload(file.id, file.name)}
                                                    disabled={downloadFileMutation.isPending}
                                                    title="Baixar arquivo"
                                                >
                                                    {downloadFileMutation.isPending ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <Download className="w-4 h-4" />
                                                    )}
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar / Informações Adicionais */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Resumo</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Status</span>
                                        <span className="font-medium text-blue-600">Em Andamento</span>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Documentos</span>
                                        <span className="font-medium">{arquivos.length}</span>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Visibilidade</span>
                                        <span className="font-medium">Restrita</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                            <h3 className="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-2 flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                Histórico Recente
                            </h3>
                            <p className="text-xs text-blue-700 dark:text-blue-300">
                                Última atualização realizada em {formatarData(processo.updatedAt)}.
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default DetalhesProcesso;
