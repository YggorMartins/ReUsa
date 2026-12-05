import React, { useState, useEffect } from "react";
import { Item, Category, ItemType } from "../types";
import { api } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { ItemGrid } from "../components/ItemGrid";
import { RequestModal } from "../components/RequestModal";
import { Sparkles, HeartHandshake, ShieldCheck, Users } from "lucide-react";

interface FeedPageProps {
  onOpenCreateItem: () => void;
  onOpenAuth: () => void;
}

export const FeedPage: React.FC<FeedPageProps> = ({
  onOpenCreateItem,
  onOpenAuth,
}) => {
  const { user, isAuthenticated } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | "TODAS">(
    "TODAS",
  );
  const [selectedType, setSelectedType] = useState<ItemType | "TODOS">("TODOS");
  const [apiError, setApiError] = useState(false);

  // Modal de solicitação
  const [selectedItemToRequest, setSelectedItemToRequest] =
    useState<Item | null>(null);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);

  const fetchItems = async () => {
    setIsLoading(true);
    setApiError(false);
    try {
      const params: Record<string, string> = {};
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedCategory !== "TODAS") params.category = selectedCategory;
      if (selectedType !== "TODOS") params.type = selectedType;

      const response = await api.get("/items", { params });
      setItems(response.data);
    } catch (error) {
      console.error("Erro ao carregar itens do feed:", error);
      setApiError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems();
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, selectedType]);

  const handleRequestItem = (item: Item) => {
    if (!isAuthenticated) {
      onOpenAuth();
      return;
    }
    setSelectedItemToRequest(item);
    setIsRequestModalOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Banner Principal de Boas-Vindas Comunitário */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-800 rounded-3xl p-6 sm:p-10 text-white shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 backdrop-blur-md border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-bold text-emerald-100">
            <Sparkles className="w-4 h-4 text-emerald-300" />
            Economia Solidária no Derby Clube (Barretos)
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Empreste, doe e compartilhe ferramentas e utilidades com seus
            vizinhos.
          </h1>

          <p className="text-sm sm:text-base text-emerald-100/90 font-medium leading-relaxed">
            Por que comprar algo que você só vai usar uma vez no ano? No ReUsa,
            o bairro se ajuda com confiança, segurança e zero desperdício.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  onOpenAuth();
                  return;
                }
                onOpenCreateItem();
              }}
              className="bg-white hover:bg-emerald-50 text-emerald-900 font-extrabold text-sm px-6 py-3.5 rounded-2xl shadow-lg transition active:scale-95"
            >
              Colocar Item para Compartilhar
            </button>
          </div>
        </div>

        {/* Pilares em cards flutuantes na parte inferior do banner */}
        <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold text-emerald-100">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-emerald-300 shrink-0" />
            <span>100% Gratuito e Comunitário</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-300 shrink-0" />
            <span>Dados Protegidos por LGPD</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-300 shrink-0" />
            <span>Exclusivo para o Bairro</span>
          </div>
        </div>

        {/* Círculos decorativos de fundo */}
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-10 -top-10 w-60 h-60 bg-emerald-400/10 rounded-full blur-xl pointer-events-none" />
      </section>

      {/* Alerta caso a API backend ainda não esteja respondendo */}
      {apiError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex min-w-0 items-center gap-2">
            <span className="text-base">⚠️</span>
            <span>
              <strong>Aviso de Conexão:</strong> Não foi possível comunicar com
              o servidor da aplicação. Verifique se a API está em execução.
            </span>
          </div>
          <button
            onClick={fetchItems}
            className="bg-amber-200 hover:bg-amber-300 font-bold px-3 py-1.5 rounded-lg text-amber-900 transition shrink-0"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* Grid com Busca e Filtros */}
      <section>
        <ItemGrid
          items={items}
          isLoading={isLoading}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedType={selectedType}
          onSelectType={setSelectedType}
          currentUserId={user?.id}
          onRequestItem={handleRequestItem}
        />
      </section>

      {/* Modal de Solicitação */}
      <RequestModal
        item={selectedItemToRequest}
        isOpen={isRequestModalOpen}
        onClose={() => {
          setIsRequestModalOpen(false);
          setSelectedItemToRequest(null);
        }}
        onSuccess={() => {
          fetchItems();
          alert(
            "Solicitação enviada com sucesso! Você pode acompanhar o status no 'Meu Painel'.",
          );
        }}
      />
    </div>
  );
};
