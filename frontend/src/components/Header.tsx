import React from "react";
import { useAuth } from "../contexts/AuthContext";
import {
  Share2,
  PlusCircle,
  LayoutDashboard,
  LogOut,
  User as UserIcon,
  Home,
} from "lucide-react";

interface HeaderProps {
  currentTab: "feed" | "dashboard";
  onTabChange: (tab: "feed" | "dashboard") => void;
  onOpenCreateItem: () => void;
  onOpenAuth: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  onOpenCreateItem,
  onOpenAuth,
}) => {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo e Identificação Local */}
          <div
            onClick={() => onTabChange("feed")}
            className="flex min-w-0 items-center gap-2 sm:gap-3 cursor-pointer group select-none"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-600 rounded-xl sm:rounded-2xl flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:bg-emerald-700 transition shrink-0">
              <Share2 className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 group-hover:text-emerald-700 transition">
                  ReUsa
                </span>
                <span className="hidden sm:inline-flex text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                  Comunidade
                </span>
              </div>
              <p className="hidden sm:block text-xs font-semibold text-slate-500">
                Derby Clube • Barretos/SP
              </p>
            </div>
          </div>

          {/* Navegação Central */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1.5 rounded-2xl">
            <button
              onClick={() => onTabChange("feed")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition ${
                currentTab === "feed"
                  ? "bg-white text-emerald-800 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Home className="w-4 h-4" />
              Mural de Itens
            </button>
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  onOpenAuth();
                  return;
                }
                onTabChange("dashboard");
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition ${
                currentTab === "dashboard"
                  ? "bg-white text-emerald-800 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Meu Painel
            </button>
          </nav>

          {/* Ações e Usuário */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  onOpenAuth();
                  return;
                }
                onOpenCreateItem();
              }}
              aria-label="Anunciar item"
              title="Anunciar item"
              className="flex min-h-11 items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-sm p-2.5 sm:px-4 sm:py-2.5 rounded-xl shadow-md shadow-emerald-600/25 transition"
            >
              <PlusCircle className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Anunciar Item</span>
            </button>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
                <div className="hidden lg:block text-right">
                  <p className="text-sm font-bold text-slate-900 leading-none">
                    {user.name.split(" ")[0]}
                  </p>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {user.neighborhood}
                  </span>
                </div>
                <button
                  onClick={logout}
                  title="Sair da conta"
                  className="min-h-11 min-w-11 p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                aria-label="Entrar"
                title="Entrar"
                className="flex min-h-11 min-w-11 items-center justify-center gap-2 border border-slate-300 hover:border-slate-400 text-slate-700 font-bold text-sm p-2.5 sm:px-4 sm:py-2.5 rounded-xl hover:bg-slate-50 transition"
              >
                <UserIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Entrar</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="flex md:hidden items-center justify-around py-1.5 border-t border-slate-100">
          <button
            onClick={() => onTabChange("feed")}
            className={`flex min-h-11 items-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold ${
              currentTab === "feed"
                ? "text-emerald-700 bg-emerald-50"
                : "text-slate-600"
            }`}
          >
            <Home className="w-4 h-4" />
            Mural
          </button>
          <button
            onClick={() => {
              if (!isAuthenticated) {
                onOpenAuth();
                return;
              }
              onTabChange("dashboard");
            }}
            className={`flex min-h-11 items-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold ${
              currentTab === "dashboard"
                ? "text-emerald-700 bg-emerald-50"
                : "text-slate-600"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Meu Painel
          </button>
        </div>
      </div>
    </header>
  );
};
