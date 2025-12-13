import { LayoutDashboard, FileText, Users, Settings, HelpCircle, ChevronDown, ClipboardList, BarChart3 } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const navItems = [
  { title: "Dashboard", icon: LayoutDashboard, url: "/admin/dashboard" },
  { title: "Usuários", icon: Users, url: "/admin/usuarios" },
  { title: "Configurações", icon: Settings, url: "/admin/configuracoes" },
  { title: "Ajuda", icon: HelpCircle, url: "/admin/ajuda" },
];

const documentosSubItems = [
  { title: "Pendentes", icon: ClipboardList, url: "/admin/documentos-pendentes" },
  { title: "Aprovados", icon: FileText, url: "/admin/documentos-aprovados" },
  { title: "Rejeitados", icon: FileText, url: "/admin/documentos-rejeitados" },
];

export const AdminSidebar = () => {
  const location = useLocation();
  const [documentosOpen, setDocumentosOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isDocumentosActive = location.pathname.startsWith("/admin/documentos");

  const handleMouseLeave = () => {
    setIsHovered(false);
    setDocumentosOpen(false);
  };

  return (
    <aside
      className="group fixed bottom-4 left-4 top-20 mt-2 z-40 w-[67px] rounded-2xl bg-slate-800 transition-all duration-300 hover:w-56"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      <nav className="mt-2 p-3">
        {/* Dashboard */}
        <NavLink
          to="/admin/dashboard"
          end
          className={`flex h-12 items-center gap-3 rounded-xl px-3 text-gray-400 transition-colors duration-200 hover:bg-white/5 hover:text-white ${
            location.pathname === "/admin/dashboard" ? "bg-blue-500/20 !text-blue-400" : ""
          }`}
        >
          <LayoutDashboard className="h-5 w-5 shrink-0" />
          <span className="whitespace-nowrap text-sm font-medium opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            Dashboard
          </span>
        </NavLink>

        {/* Documentos with submenu */}
        <Collapsible open={documentosOpen} onOpenChange={setDocumentosOpen} className="mt-1">
          <CollapsibleTrigger
            className={`flex h-12 w-full items-center gap-3 rounded-xl px-3 text-gray-400 transition-colors duration-200 hover:bg-white/5 hover:text-white ${
              isDocumentosActive ? "bg-blue-500/20 !text-blue-400" : ""
            }`}
          >
            <FileText className="h-5 w-5 shrink-0" />
            <span className="whitespace-nowrap text-sm font-medium opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex-1 text-left">
              Documentos
            </span>
            <ChevronDown className={`h-4 w-4 shrink-0 opacity-0 transition-all duration-300 group-hover:opacity-100 ${documentosOpen ? "rotate-180" : ""}`} />
          </CollapsibleTrigger>
          <CollapsibleContent className={`overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down ${!isHovered ? 'hidden' : ''}`}>
            <div className="ml-4 mt-1 space-y-1 border-l border-gray-600 pl-2">
              {documentosSubItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <NavLink
                    key={item.title}
                    to={item.url}
                    end
                    className={`flex h-10 items-center gap-3 rounded-xl px-3 text-gray-400 transition-colors duration-200 hover:bg-white/5 hover:text-white ${
                      isActive ? "bg-blue-500/20 !text-blue-400" : ""
                    }`}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="whitespace-nowrap text-xs font-medium opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      {item.title}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Other nav items */}
        {navItems.slice(1).map((item) => {
          const isActive = location.pathname === item.url;
          return (
            <NavLink
              key={item.title}
              to={item.url}
              end
              className={`flex h-12 items-center gap-3 rounded-xl px-3 text-gray-400 transition-colors duration-200 hover:bg-white/5 hover:text-white mt-1 ${
                isActive ? "bg-blue-500/20 !text-blue-400" : ""
              }`}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              <span className="whitespace-nowrap text-sm font-medium opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                {item.title}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};
