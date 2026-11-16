import React, { useState } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Header } from "./components/Header";
import { FeedPage } from "./pages/FeedPage";
import { DashboardPage } from "./pages/DashboardPage";
import { CreateItemModal } from "./components/CreateItemModal";
import { AuthModal } from "./components/AuthModal";
import { Heart, ShieldCheck, MapPin } from "lucide-react";

const MainLayout: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<"feed" | "dashboard">("feed");
  const [isCreateItemOpen, setIsCreateItemOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      
      {/* Barra de Navegação Superior */}
      <Header
        currentTab={currentTab}
        onTabChange={(tab) => {
          if (tab === "dashboard" && !isAuthenticated) {
            setIsAuthModalOpen(true);
            return;
          }
          setCurrentTab(tab);
        }}
        onOpenCreateItem={() => {
          if (!isAuthenticated) {
            setIsAuthModalOpen(true);
            return;
          }
          setIsCreateItemOpen(true);
        }}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {currentTab === "feed" ? (
          <FeedPage
            onOpenCreateItem={() => {
              if (!isAuthenticated) {
                setIsAuthModalOpen(true);
                return;
              }
              setIsCreateItemOpen(true);
            }}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          />
        ) : (
          <DashboardPage
            onOpenCreateItem={() => setIsCreateItemOpen(true)}
          />
        )}
      </main>

      {/* Rodapé Comunitário */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-8 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-6 text-slate-600 font-semibold">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-600" />
              Bairro Vida Nova IV, Barretos/SP
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Conformidade LGPD & Proteção de Dados
            </span>
            <span className="flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
              Economia Circular & Solidária
            </span>
          </div>
          <p className="text-slate-400">
            ReUsa &copy; {new Date().getFullYear()} — Plataforma de Empréstimos e Doações entre Vizinhos.
          </p>
        </div>
      </footer>

      {/* Modais Globais */}
      <CreateItemModal
        isOpen={isCreateItemOpen}
        onClose={() => setIsCreateItemOpen(false)}
        onSuccess={() => {
          // Recarrega página ou dispara evento para atualizar listagem
          window.dispatchEvent(new Event("item-created"));
        }}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}

export default App;

