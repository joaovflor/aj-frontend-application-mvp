import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Scale, ArrowLeft, Eye, EyeOff, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const Auth = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.target as HTMLFormElement);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      await login(email, password);

      toast({
        title: "Login realizado com sucesso!",
        description: "Redirecionando...",
      });

      // Redireciona baseado no tipo de usuário
      const userData = JSON.parse(localStorage.getItem("authUser") || "{}");
      if (userData.tipo === "administrador") {
        navigate("/admin/dashboard");
      } else {
        navigate("/upload-documentos");
      }
    } catch (error) {
      toast({
        title: "Erro ao fazer login",
        description: "E-mail ou senha incorretos",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-muted/30 to-background p-4">
      {/* Back Button */}
      <Link
        to="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar
      </Link>

      <Card className="w-full max-w-md glass-card animate-fade-in-up">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="p-3 rounded-full bg-gradient-to-br from-primary to-primary-glow shadow-elegant">
              <Scale className="w-8 h-8 text-primary-foreground" />
            </div>
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">AJ Judicial</CardTitle>
            <CardDescription className="text-base mt-2">
              Acesse sua conta ou solicite acesso
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="login">Entrar</TabsTrigger>
              <TabsTrigger value="signup">Solicitar Acesso</TabsTrigger>
            </TabsList>

            {/* Login Tab */}
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="seu@email.com"
                    required
                    className="transition-all duration-300 focus:shadow-elegant"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      required
                      className="transition-all duration-300 focus:shadow-elegant pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded border-input" />
                    <span className="text-muted-foreground">Lembrar-me</span>
                  </label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <a
                          href="mailto:contato@ajjudicial.com.br?subject=Solicita%C3%A7%C3%A3o%20de%20Altera%C3%A7%C3%A3o%20de%20Senha"
                          className="text-primary hover:underline"
                        >
                          Esqueceu a senha?
                        </a>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Entre em contato via email para solicitar alteração de senha</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <Button
                  type="submit"
                  variant="default"
                  size="lg"
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? "Entrando..." : "Entrar"}
                </Button>
              </form>
            </TabsContent>

            {/* Signup Tab */}
            <TabsContent value="signup">
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <Mail className="w-12 h-12 mx-auto text-primary" />
                  <h3 className="text-lg font-semibold">Solicite seu Acesso</h3>
                  <p className="text-sm text-muted-foreground">
                    Para criar uma conta, entre em contato conosco via email com suas informações.
                  </p>
                </div>

                <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                  <p className="text-sm font-medium">Informações necessárias:</p>
                  <ul className="text-sm text-muted-foreground space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>Nome completo</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>E-mail corporativo</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>Nome da empresa</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>CNPJ da empresa</span>
                    </li>
                  </ul>
                </div>

                <Button
                  asChild
                  variant="hero"
                  size="lg"
                  className="w-full"
                >
                  <a href="mailto:contato@ajjudicial.com.br?subject=Solicita%C3%A7%C3%A3o%20de%20Acesso%20ao%20Sistema&body=Nome%20Completo%3A%0A%0AE-mail%3A%0A%0ANome%20da%20Empresa%3A%0A%0ACNPJ%3A%0A%0A">
                    <Mail className="w-4 h-4 mr-2" />
                    Solicitar Acesso via Email
                  </a>
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  Retornaremos seu contato em até 24 horas úteis
                </p>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            <p>
              Esta é uma área segura protegida por criptografia de ponta a ponta.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
