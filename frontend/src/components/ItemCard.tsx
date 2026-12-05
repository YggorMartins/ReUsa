import React from "react";
import { Item } from "../types";
import {
  Wrench,
  Tv,
  BookOpen,
  Package,
  UserCheck,
  ShieldCheck,
  PhoneCall,
  Lock,
} from "lucide-react";

interface ItemCardProps {
  item: Item;
  currentUserId?: string;
  onRequest: (item: Item) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  currentUserId,
  onRequest,
}) => {
  const isOwner = currentUserId === item.owner.id;
  const isAvailable = item.status === "DISPONIVEL";

  // Ícones por categoria
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "FERRAMENTAS":
        return <Wrench className="w-4 h-4" />;
      case "ELETRO":
        return <Tv className="w-4 h-4" />;
      case "LIVROS":
        return <BookOpen className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "FERRAMENTAS":
        return "Ferramentas";
      case "ELETRO":
        return "Eletrodoméstico";
      case "LIVROS":
        return "Livros & Estudos";
      default:
        return "Diversos";
    }
  };

  // Cores por tipo
  const getTypeBadge = (type: string) => {
    switch (type) {
      case "EMPRESTIMO":
        return (
          <span className="bg-sky-100 text-sky-800 border border-sky-200 text-xs font-bold px-2.5 py-1 rounded-lg">
            Empréstimo
          </span>
        );
      case "DOACAO":
        return (
          <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold px-2.5 py-1 rounded-lg">
            Doação Gratuita
          </span>
        );
      case "TROCA":
        return (
          <span className="bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold px-2.5 py-1 rounded-lg">
            Troca Simbólica
          </span>
        );
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "DISPONIVEL":
        return (
          <span className="inline-flex items-center gap-1 bg-green-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            Disponível
          </span>
        );
      case "EMPRESTADO":
        return (
          <span className="bg-amber-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            Emprestado no Bairro
          </span>
        );
      case "FINALIZADO":
        return (
          <span className="bg-slate-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            Encerrado
          </span>
        );
      default:
        return null;
    }
  };

  const cleanPhone = item.owner.phone
    ? item.owner.phone.replace(/\D/g, "")
    : "";
  const whatsappUrl = `https://wa.me/55${cleanPhone}?text=Olá,%20vi%20seu%20item%20"${encodeURIComponent(
    item.title,
  )}"%20no%20ReUsa%20(Derby%20Clube)!`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col group">
      {/* Imagem do Item ou Placeholder Temático */}
      <div className="relative h-48 bg-slate-100 overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              // Fallback se a imagem quebrar
              (e.target as HTMLElement).style.display = "none";
            }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-slate-100">
            <Package className="w-12 h-12 stroke-1 text-slate-300 mb-1" />
            <span className="text-xs font-semibold text-slate-400">
              Sem foto cadastrada
            </span>
          </div>
        )}

        {/* Badges superiores flutuantes */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {getTypeBadge(item.type)}
        </div>
        <div className="absolute top-3 right-3">
          {getStatusBadge(item.status)}
        </div>
      </div>

      {/* Conteúdo do Card */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Categoria */}
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
            {getCategoryIcon(item.category)}
            <span>{getCategoryLabel(item.category)}</span>
          </div>

          {/* Título */}
          <h3 className="font-extrabold text-slate-900 text-lg leading-snug mb-2 group-hover:text-emerald-700 transition-colors">
            {item.title}
          </h3>

          {/* Descrição */}
          <p className="text-sm text-slate-600 line-clamp-3 mb-4 leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Informações do Proprietário & Proteção LGPD */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
            <div className="flex min-w-0 items-center gap-1.5 text-slate-700 font-semibold">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span className="break-words">{item.owner.name}</span>
            </div>
            <span className="ml-auto text-right text-slate-400 text-[11px] font-medium">
              {item.owner.neighborhood}
            </span>
          </div>

          {/* LGPD: Exibição condicional de contato */}
          {item.owner.contactUnlocked && item.owner.phone ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5 text-xs text-emerald-900 font-bold">
                <PhoneCall className="w-4 h-4 text-emerald-600 animate-bounce" />
                <span className="break-all">{item.owner.phone}</span>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-sm transition"
              >
                Chamar no Zap
              </a>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2 flex items-center gap-2 text-slate-500 text-[11px]">
              <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                Contato oculto por privacidade (LGPD). Liberado após aprovação
                mútua.
              </span>
            </div>
          )}

          {/* Botão de Ação */}
          {isOwner ? (
            <div className="w-full text-center py-2 px-3 bg-slate-100 rounded-xl text-xs font-bold text-slate-600">
              Item anunciado por você
            </div>
          ) : (
            <button
              onClick={() => onRequest(item)}
              disabled={!isAvailable}
              className={`w-full py-3 px-4 rounded-xl font-bold text-sm shadow-sm transition flex items-center justify-center gap-2 ${
                isAvailable
                  ? "bg-slate-900 hover:bg-emerald-600 text-white active:scale-[0.98]"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              {item.type === "EMPRESTIMO" && "Solicitar Empréstimo"}
              {item.type === "DOACAO" && "Solicitar Doação"}
              {item.type === "TROCA" && "Propor Troca"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
