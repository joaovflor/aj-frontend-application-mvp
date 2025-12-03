import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Upload, FileText, X, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Tipos de dados
interface Processo {
  id: string;
  numero: string;
  empresa: string;
  status: string;
}

type TipoDocumento = "habilitacao_credito" | "procuracao" | "contestacao" | "outros";

interface UploadFormData {
  processoId: string;
  tipoDocumento: TipoDocumento;
  descricao?: string;
  arquivo: File | null;
}

// Dados mocados de processos
const MOCK_PROCESSOS: Processo[] = [
  { 
    id: "1", 
    numero: "0001234-56.2023.8.19.0001", 
    empresa: "Empresa A Ltda",
    status: "Em andamento"
  },
  { 
    id: "2", 
    numero: "0009876-54.2023.8.19.0001", 
    empresa: "Empresa B S/A",
    status: "Em andamento"
  },
  { 
    id: "3", 
    numero: "0005555-33.2023.8.19.0002", 
    empresa: "Empresa C ME",
    status: "Análise de documentos"
  },
  { 
    id: "4", 
    numero: "0007777-88.2023.8.19.0003", 
    empresa: "Empresa D EIRELI",
    status: "Aguardando documentação"
  },
];

// Tipos de documento disponíveis
const TIPOS_DOCUMENTO = [
  { value: "habilitacao_credito", label: "Habilitação de Crédito" },
  { value: "procuracao", label: "Procuração" },
  { value: "contestacao", label: "Contestação" },
  { value: "outros", label: "Outros" },
] as const;

// Validações
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
];

const ACCEPTED_FILE_EXTENSIONS = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"];

// Schema de validação com Zod
const uploadSchema = z.object({
  processoId: z.string().min(1, "Selecione um processo"),
  tipoDocumento: z.enum(["habilitacao_credito", "procuracao", "contestacao", "outros"], {
    errorMap: () => ({ message: "Selecione o tipo de documento" }),
  }),
  descricao: z.string().max(500, "Descrição deve ter no máximo 500 caracteres").optional(),
  arquivo: z
    .instanceof(File, { message: "Selecione um arquivo" })
    .refine((file) => file.size <= MAX_FILE_SIZE, "Arquivo deve ter no máximo 10MB")
    .refine(
      (file) => ACCEPTED_FILE_TYPES.includes(file.type),
      "Formato de arquivo não suportado. Use PDF, DOC, DOCX, JPG ou PNG"
    ),
});

const UploadDocumentos = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [processos, setProcessos] = useState<Processo[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      processoId: "",
      tipoDocumento: undefined,
      descricao: "",
      arquivo: null,
    },
  });

  const processoId = watch("processoId");
  const tipoDocumento = watch("tipoDocumento");
  const descricao = watch("descricao");

  useEffect(() => {
    checkAuth();
    loadProcessos();
  }, []);

  const checkAuth = () => {
    // Verifica sessão mocada
    const mockSession = localStorage.getItem("mockSession");

    if (!mockSession) {
      navigate("/auth");
      return;
    }

    const session = JSON.parse(mockSession);
    setUser({ email: session.email });
  };

  const loadProcessos = () => {
    // Carrega processos mocados
    setProcessos(MOCK_PROCESSOS);
  };

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE) {
      return "Arquivo deve ter no máximo 10MB";
    }

    if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
      const extension = file.name.split(".").pop()?.toLowerCase();
      if (!extension || !ACCEPTED_FILE_EXTENSIONS.includes(`.${extension}`)) {
        return "Formato não suportado. Use PDF, DOC, DOCX, JPG ou PNG";
      }
    }

    return null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const error = validateFile(file);
      if (error) {
        toast({
          title: "Arquivo inválido",
          description: error,
          variant: "destructive",
        });
        e.target.value = "";
        return;
      }
      setSelectedFile(file);
      setValue("arquivo", file, { shouldValidate: true });
      setUploadSuccess(false);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setValue("arquivo", null);
    setUploadSuccess(false);
    const fileInput = document.getElementById("arquivo") as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  const simulateUploadProgress = async () => {
    setUploadProgress(0);
    for (let i = 0; i <= 100; i += 10) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      setUploadProgress(i);
    }
  };

  const onSubmit = async (data: UploadFormData) => {
    setIsUploading(true);
    setUploadSuccess(false);

    try {
      // Simula progresso de upload
      await simulateUploadProgress();

      // Prepara FormData para o endpoint (quando disponível)
      const formData = new FormData();
      formData.append("processoId", data.processoId);
      formData.append("tipoDocumento", data.tipoDocumento);
      if (data.descricao) {
        formData.append("descricao", data.descricao);
      }
      if (data.arquivo) {
        formData.append("arquivo", data.arquivo);
      }

      // Mock: Log dos dados que seriam enviados
      const processo = processos.find((p) => p.id === data.processoId);
      const tipoDoc = TIPOS_DOCUMENTO.find((t) => t.value === data.tipoDocumento);

      console.log("=== MOCK UPLOAD ===");
      console.log("Processo:", processo?.numero, "-", processo?.empresa);
      console.log("Tipo:", tipoDoc?.label);
      console.log("Descrição:", data.descricao || "(vazio)");
      console.log("Arquivo:", data.arquivo?.name, "-", (data.arquivo!.size / 1024).toFixed(2), "KB");
      console.log("User:", user.email);

      // Quando o endpoint estiver disponível, descomentar:
      /*
      const token = localStorage.getItem('authToken');
      const response = await fetch('/api/credores/documentos/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Erro ao enviar documento');
      }

      const result = await response.json();
      */

      // Mock: Simula resposta de sucesso
      await new Promise((resolve) => setTimeout(resolve, 500));

      setUploadSuccess(true);
      toast({
        title: "Documento enviado com sucesso!",
        description: `Seu documento foi recebido e está aguardando análise do administrador judicial.`,
      });

      // Limpa o formulário
      reset();
      setSelectedFile(null);
      setUploadProgress(0);

      // Remove sucesso após alguns segundos
      setTimeout(() => {
        setUploadSuccess(false);
      }, 5000);
    } catch (error: any) {
      console.error("Erro no upload:", error);
      toast({
        title: "Erro no envio",
        description: error.message || "Ocorreu um erro ao enviar o documento. Tente novamente.",
        variant: "destructive",
      });
      setUploadProgress(0);
    } finally {
      setIsUploading(false);
    }
  };

  const getFileIcon = (file: File) => {
    if (file.type.includes("pdf")) return "📄";
    if (file.type.includes("word")) return "📝";
    if (file.type.includes("image")) return "🖼️";
    return "📎";
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8 animate-fade-in-up">
            <h1 className="font-display text-4xl font-bold mb-4">Upload de Documentos</h1>
            <p className="text-lg text-muted-foreground">
              Envie documentos relacionados aos processos de recuperação judicial para análise
            </p>
          </div>

          {uploadSuccess && (
            <Alert className="mb-6 animate-fade-in-up border-green-500 bg-green-50 dark:bg-green-950">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 dark:text-green-200">
                Documento enviado com sucesso! Ele será analisado pelo administrador judicial antes da publicação.
              </AlertDescription>
            </Alert>
          )}

          <Card className="glass-card animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            <CardHeader>
              <CardTitle>Enviar Documento</CardTitle>
              <CardDescription>
                Preencha todos os campos obrigatórios para enviar seu documento
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Campo: Processo */}
                <div className="space-y-2">
                  <Label htmlFor="processo" className="flex items-center gap-1">
                    Processo <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={processoId}
                    onValueChange={(value) => setValue("processoId", value, { shouldValidate: true })}
                    disabled={isUploading}
                  >
                    <SelectTrigger id="processo" className={errors.processoId ? "border-red-500" : ""}>
                      <SelectValue placeholder="Selecione o processo" />
                    </SelectTrigger>
                    <SelectContent>
                      {processos.map((processo) => (
                        <SelectItem key={processo.id} value={processo.id} className="group">
                          <div className="flex flex-col items-start">
                            <span className="font-medium">{processo.numero}</span>
                            <span className="text-xs text-muted-foreground group-data-[highlighted]:text-white">
                              {processo.empresa} • {processo.status}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.processoId && (
                    <p className="text-sm text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.processoId.message}
                    </p>
                  )}
                </div>

                {/* Campo: Tipo de Documento */}
                <div className="space-y-2">
                  <Label htmlFor="tipoDocumento" className="flex items-center gap-1">
                    Tipo de Documento <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={tipoDocumento}
                    onValueChange={(value) =>
                      setValue("tipoDocumento", value as TipoDocumento, { shouldValidate: true })
                    }
                    disabled={isUploading}
                  >
                    <SelectTrigger id="tipoDocumento" className={errors.tipoDocumento ? "border-red-500" : ""}>
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {TIPOS_DOCUMENTO.map((tipo) => (
                        <SelectItem key={tipo.value} value={tipo.value}>
                          {tipo.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.tipoDocumento && (
                    <p className="text-sm text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.tipoDocumento.message}
                    </p>
                  )}
                </div>

                {/* Campo: Descrição (opcional) */}
                <div className="space-y-2">
                  <Label htmlFor="descricao">
                    Descrição (opcional)
                    <span className="text-xs text-muted-foreground ml-2">
                      {descricao?.length || 0}/500
                    </span>
                  </Label>
                  <Textarea
                    id="descricao"
                    placeholder="Adicione informações adicionais sobre o documento..."
                    className="resize-none"
                    rows={4}
                    maxLength={500}
                    disabled={isUploading}
                    {...register("descricao")}
                  />
                  {errors.descricao && (
                    <p className="text-sm text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.descricao.message}
                    </p>
                  )}
                </div>

                {/* Campo: Upload de Arquivo */}
                <div className="space-y-2">
                  <Label htmlFor="arquivo" className="flex items-center gap-1">
                    Arquivo <span className="text-red-500">*</span>
                  </Label>

                  {!selectedFile ? (
                    <div
                      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                        errors.arquivo
                          ? "border-red-500 bg-red-50 dark:bg-red-950/10"
                          : "hover:border-primary"
                      } ${isUploading ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      <input
                        id="arquivo"
                        type="file"
                        accept={ACCEPTED_FILE_EXTENSIONS.join(",")}
                        onChange={handleFileChange}
                        className="hidden"
                        disabled={isUploading}
                      />
                      <label htmlFor="arquivo" className={isUploading ? "" : "cursor-pointer"}>
                        <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground mb-2">
                          Clique para selecionar um arquivo
                        </p>
                        <p className="text-xs text-muted-foreground">
                          PDF, DOC, DOCX, JPG, PNG (máx. 10MB)
                        </p>
                      </label>
                    </div>
                  ) : (
                    <div className="border rounded-lg p-4 bg-muted">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <span className="text-2xl">{getFileIcon(selectedFile)}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {(selectedFile.size / 1024).toFixed(2)} KB
                            </p>
                          </div>
                        </div>
                        {!isUploading && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={removeFile}
                            className="ml-2"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                  {errors.arquivo && (
                    <p className="text-sm text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.arquivo.message}
                    </p>
                  )}
                </div>

                {/* Barra de Progresso */}
                {isUploading && (
                  <div className="space-y-2 animate-fade-in-up">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Enviando documento...</span>
                      <span className="font-medium">{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-2" />
                  </div>
                )}

                {/* Botões de Ação */}
                <div className="flex gap-4">
                  <Button
                    type="submit"
                    variant="default"
                    size="lg"
                    className="flex-1"
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Enviar Documento
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => navigate("/")}
                    disabled={isUploading}
                  >
                    Cancelar
                  </Button>
                </div>

                {/* Informação sobre o processo */}
                <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
                  <p>
                    ℹ️ Seu documento será analisado pelo administrador judicial antes de ser
                    publicado na área pública do processo.
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default UploadDocumentos;
