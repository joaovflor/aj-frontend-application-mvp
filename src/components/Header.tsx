import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, X, Scale, LogOut, User, Settings, FileText, Users, ClipboardList } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, isLoading, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Sobre", path: "/sobre" },
    { name: "Serviços", path: "/servicos" },
    { name: "Contato", path: "/contato" },
    { name: "Recuperações Judiciais", path: "/recuperacoes-judiciais" }
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "backdrop-blur-lg bg-background/95 border-b border-border shadow-elegant" : "bg-background/80 backdrop-blur-md"}`}>
      <div className="p-4 mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-6 group">
          <Scale className="h-8 w-8 text-primary" />
          <span className="font-display text-xl font-bold text-foreground">
            AJ Company
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-10">
          {navLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-lg font-medium transition-colors hover:text-primary ${location.pathname === link.path ? "text-primary" : "text-foreground"}`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:block">
          {!isLoading && isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-left">
                    <p className="text-sm font-medium">Olá, {user.name?.split(' ')[0] || 'Usuário'}</p>
                    <p className="text-xs text-muted-foreground">
                      {isAdmin ? "Administrador" : "Credor"}
                    </p>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div>
                    <p className="font-medium">{user.name || 'Usuário'}</p>
                    <p className="text-xs text-muted-foreground">{user.email || ''}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {isAdmin ? (
                  <>
                    <DropdownMenuItem asChild>
                      <Link to="/admin/dashboard" className="flex items-center cursor-pointer">
                        <ClipboardList className="w-4 h-4 mr-2" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/admin/documentos-pendentes" className="flex items-center cursor-pointer">
                        <ClipboardList className="w-4 h-4 mr-2" />
                        Documentos Pendentes
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/admin/usuarios" className="flex items-center cursor-pointer">
                        <Users className="w-4 h-4 mr-2" />
                        Administração de Usuários
                      </Link>
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuItem asChild>
                      <Link to="/upload-documentos" className="flex items-center cursor-pointer">
                        <FileText className="w-4 h-4 mr-2" />
                        Upload de Documentos
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/meus-documentos" className="flex items-center cursor-pointer">
                        <FileText className="w-4 h-4 mr-2" />
                        Meus Documentos
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/recuperacoes-judiciais" className="flex items-center cursor-pointer">
                        <ClipboardList className="w-4 h-4 mr-2" />
                        Recuperações Judiciais
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}

                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="default">
              <Link to="/auth">Área Restrita</Link>
            </Button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button className="md:hidden text-foreground" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Toggle menu">
          {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && <div className="md:hidden border-t border-border/50 bg-background/95 backdrop-blur-lg">
        <nav className="container mx-auto px-4 py-4 flex flex-col gap-4">
          {navLinks.map(link => <Link key={link.path} to={link.path} className={`text-sm font-medium transition-colors hover:text-primary ${location.pathname === link.path ? "text-primary" : "text-foreground"}`} onClick={() => setIsMobileMenuOpen(false)}>
            {link.name}
          </Link>)}
          {!isLoading && isAuthenticated && user ? (
            <>
              <div className="pt-2 pb-2 border-t border-border/50">
                <div className="flex items-center gap-2 px-2 mb-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{user.name || 'Usuário'}</p>
                    <p className="text-xs text-muted-foreground">{user.email || ''}</p>
                  </div>
                </div>
              </div>
              {isAdmin ? (
                <>
                  <Link
                    to="/admin/dashboard"
                    className="text-sm font-medium text-foreground hover:text-primary transition-colors block"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/admin/documentos-pendentes"
                    className="text-sm font-medium text-foreground hover:text-primary transition-colors block"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Documentos Pendentes
                  </Link>
                  <Link
                    to="/admin/usuarios"
                    className="text-sm font-medium text-foreground hover:text-primary transition-colors block"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Administração de Usuários
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/upload-documentos"
                    className="text-sm font-medium text-foreground hover:text-primary transition-colors block"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Upload de Documentos
                  </Link>
                  <Link
<<<<<<< HEAD
                    to="/processo/:id"
=======
                    to="/meus-documentos"
>>>>>>> f05b03a512f9e92c19b79cfa23b572dcbfe47511
                    className="text-sm font-medium text-foreground hover:text-primary transition-colors block"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Meus Documentos
                  </Link>
                  <Link
                    to="/recuperacoes-judiciais"
                    className="text-sm font-medium text-foreground hover:text-primary transition-colors block"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Recuperações Judiciais
                  </Link>
                </>
              )}
              <Button variant="ghost" className="w-full" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </>
          ) : (
            <Button asChild variant="default" className="w-full">
              <Link to="/auth" onClick={() => setIsMobileMenuOpen(false)}>
                Área Restrita
              </Link>
            </Button>
          )}
        </nav>
      </div>
      }
    </header>
  );
};

export default Header;