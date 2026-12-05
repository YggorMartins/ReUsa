import React from "react";
import { Item, Category, ItemType } from "../types";
import { ItemCard } from "./ItemCard";
import { Search, SlidersHorizontal, Sparkles, AlertCircle } from "lucide-react";

interface ItemGridProps {
  items: Item[];
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: Category | "TODAS";
  onSelectCategory: (category: Category | "TODAS") => void;
  selectedType: ItemType | "TODOS";
  onSelectType: (type: ItemType | "TODOS") => void;
  currentUserId?: string;
  onRequestItem: (item: Item) => void;
}

export const ItemGrid: React.FC<ItemGridProps> = ({
  items,
  isLoading,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  selectedType,
  onSelectType,
  currentUserId,
  onRequestItem,
}) => {
  const categories: Array<{ id: Category | "TODAS"; label: string }> = [
    { id: "TODAS", label: "Todas as Categorias" },
    { id: "FERRAMENTAS", label: "🔧 Ferramentas" },
    { id: "ELETRO", label: "🔌 Eletrodomésticos" },
    { id: "LIVROS", label: "📚 Livros & Estudos" },
    { id: "OUTROS", label: "📦 Outros Itens" },
  ];

  const types: Array<{ id: ItemType | "TODOS"; label: string }> = [
    { id: "TODOS", label: "Todos os Tipos" },
    { id: "EMPRESTIMO", label: "Empréstimos" },
    { id: "DOACAO", label: "Doações" },
    { id: "TROCA", label: "Trocas" },
  ];

  return (
    <div className="space-y-6">
      {/* Barra de Filtros e Busca Rápida */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        {/* Campo de Busca */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="O que você precisa hoje no bairro? (ex: furadeira, batedeira, escada...)"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-sm font-medium transition"
          />
        </div>

        {/* Linha de Filtros por Categoria e Tipo */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2 border-t border-slate-100">
          {/* Categorias (Pills com rolagem horizontal no mobile) */}
          <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">
              Categoria:
            </span>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`whitespace-nowrap shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                  selectedCategory === cat.id
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Tipos de transação */}
          <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <span className="shrink-0 text-xs font-bold text-slate-400 uppercase tracking-wider mr-1 flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Tipo:
            </span>
            {types.map((t) => (
              <button
                key={t.id}
                onClick={() => onSelectType(t.id)}
                className={`whitespace-nowrap shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  selectedType === t.id
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid de Itens */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="bg-white rounded-2xl border border-slate-200 h-96 p-4 animate-pulse flex flex-col justify-between"
            >
              <div className="bg-slate-200 h-44 rounded-xl mb-4 w-full" />
              <div className="space-y-2">
                <div className="h-4 bg-slate-200 rounded w-1/3" />
                <div className="h-6 bg-slate-200 rounded w-4/5" />
                <div className="h-4 bg-slate-200 rounded w-full" />
              </div>
              <div className="h-10 bg-slate-200 rounded-xl mt-4" />
            </div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <div>
          <div className="flex items-center justify-between mb-4 px-1">
            <p className="text-sm font-bold text-slate-700">
              Exibindo <span className="text-emerald-700">{items.length}</span>{" "}
              {items.length === 1 ? "item disponível" : "itens disponíveis"} no
              bairro
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                currentUserId={currentUserId}
                onRequest={onRequestItem}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center max-w-lg mx-auto space-y-4">
          <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto">
            <Sparkles className="w-8 h-8" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-slate-800">
              Nenhum item encontrado no momento
            </h4>
            <p className="text-sm text-slate-500 mt-1">
              Tente buscar com outros termos ou altere os filtros de categoria
              acima.
            </p>
          </div>
          <button
            onClick={() => {
              onSearchChange("");
              onSelectCategory("TODAS");
              onSelectType("TODOS");
            }}
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-4 py-2 rounded-xl transition"
          >
            Limpar todos os filtros
          </button>
        </div>
      )}
    </div>
  );
};
