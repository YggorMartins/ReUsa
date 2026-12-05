import React, { useState, useEffect } from "react";
import { MyItem, TransactionRequest } from "../types";
import { api } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import {
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  PhoneCall,
  Calendar,
  AlertCircle,
  Trash2,
  ExternalLink,
  ShieldCheck,
  PlusCircle,
} from "lucide-react";

interface DashboardPageProps {
  onOpenCreateItem: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onOpenCreateItem,
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"anuncios" | "solicitacoes">(
    "anuncios",
  );

  const [myItems, setMyItems] = useState<MyItem[]>([]);
  const [myRequests, setMyRequests] = useState<TransactionRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [itemsRes, requestsRes] = await Promise.all([
        api.get("/items/mine"),
        api.get("/transactions/me"),
      ]);
      setMyItems(itemsRes.data);
      setMyRequests(requestsRes.data);
    } catch (error) {
      console.error("Erro ao carregar dados do dashboard:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Atualizar status de uma solicitação (Aprovar, Recusar, Concluir)
  const handleUpdateStatus = async (
    transactionId: string,
    newStatus: "ACEITO" | "RECUSADO" | "CONCLUIDO",
  ) => {
    try {
      await api.patch(`/transactions/${transactionId}/status`, {
        status: newStatus,
      });
      await loadDashboardData();
    } catch (error: any) {
      alert(error.response?.data?.message || "Erro ao atualizar solicitação.");
    }
  };

  // Excluir anúncio
  const handleDeleteItem = async (itemId: string) => {
    if (!confirm("Tem certeza que deseja remover este anúncio do ReUsa?"))
      return;
    try {
      await api.delete(`/items/${itemId}`);
      await loadDashboardData();
    } catch (error: any) {
      alert(error.response?.data?.message || "Erro ao excluir o anúncio.");
    }
  };

  // Contagem de solicitações pendentes nos meus itens
  const pendingRequestsCount = myItems.reduce((acc, item) => {
    return (
      acc + item.transactions.filter((t) => t.status === "PENDENTE").length
    );
  }, 0);

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Dashboard */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              Painel do Morador
            </h1>
            <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
              {user?.neighborhood}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Olá, <span className="font-bold text-slate-700">{user?.name}</span>!
            Gerencie seus itens anunciados e pedidos de empréstimo.
          </p>
        </div>

        <button
          onClick={onOpenCreateItem}
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-5 py-3 rounded-2xl shadow-md shadow-emerald-600/20 transition active:scale-95 shrink-0"
        >
          <PlusCircle className="w-5 h-5 stroke-[2.5]" />
          Anunciar Novo Item
        </button>
      </div>

      {/* Abas de Navegação */}
      <div className="flex overflow-x-auto border-b border-slate-200 bg-white px-2 sm:px-4 rounded-2xl shadow-sm">
        <button
          onClick={() => setActiveTab("anuncios")}
          className={`shrink-0 whitespace-nowrap py-3 sm:py-4 px-3 sm:px-5 font-bold text-sm flex items-center gap-2 border-b-2 transition ${
            activeTab === "anuncios"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Meus Itens Anunciados</span>
          <span className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full">
            {myItems.length}
          </span>
          {pendingRequestsCount > 0 && (
            <span className="bg-amber-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full animate-bounce">
              {pendingRequestsCount} pendente
              {pendingRequestsCount > 1 ? "s" : ""}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("solicitacoes")}
          className={`shrink-0 whitespace-nowrap py-3 sm:py-4 px-3 sm:px-5 font-bold text-sm flex items-center gap-2 border-b-2 transition ${
            activeTab === "solicitacoes"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Meus Pedidos de Empréstimo</span>
          <span className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full">
            {myRequests.length}
          </span>
        </button>
      </div>

      {/* Conteúdo das Abas */}
      {isLoading ? (
        <div className="p-12 text-center">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-500">
            Carregando seus registros...
          </p>
        </div>
      ) : activeTab === "anuncios" ? (
        /* ABA 1: MEUS ITENS ANUNCIADOS */
        <div className="space-y-4">
          {myItems.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-10 text-center max-w-md mx-auto space-y-3">
              <Package className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800">
                Você ainda não anunciou nenhum item
              </h3>
              <p className="text-xs text-slate-500">
                Tem uma ferramenta, escada ou eletrodoméstico parado em casa?
                Empreste para quem mora no Derby Clube!
              </p>
              <button
                onClick={onOpenCreateItem}
                className="mt-2 inline-flex items-center gap-2 bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm hover:bg-emerald-700 transition"
              >
                Cadastrar Primeiro Item
              </button>
            </div>
          ) : (
            myItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-14 h-14 rounded-xl object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                        <Package className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base leading-tight">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                        <span className="font-bold text-emerald-700">
                          {item.type}
                        </span>
                        <span>•</span>
                        <span>{item.category}</span>
                        <span>•</span>
                        <span className="font-semibold text-slate-700">
                          Status: {item.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="self-end sm:self-center p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                    title="Excluir anúncio"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Pedidos recebidos para este item */}
                <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    Solicitações Recebidas de Vizinhos (
                    {item.transactions.length})
                  </h4>

                  {item.transactions.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Nenhuma solicitação recebida para este item até o momento.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {item.transactions.map((t) => {
                        const cleanPhone = t.requester.phone
                          ? t.requester.phone.replace(/\D/g, "")
                          : "";
                        const zapUrl = `https://wa.me/55${cleanPhone}?text=Olá%20${encodeURIComponent(
                          t.requester.name,
                        )},%20aprovei%20sua%20solicitação%20no%20ReUsa%20para%20o%20item%20"${encodeURIComponent(
                          item.title,
                        )}"!`;

                        return (
                          <div
                            key={t.id}
                            className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-slate-900">
                                  {t.requester.name}
                                </span>
                                <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-semibold">
                                  {t.requester.neighborhood}
                                </span>
                                <span
                                  className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                                    t.status === "PENDENTE"
                                      ? "bg-amber-100 text-amber-800"
                                      : t.status === "ACEITO"
                                        ? "bg-emerald-100 text-emerald-800"
                                        : t.status === "RECUSADO"
                                          ? "bg-rose-100 text-rose-800"
                                          : "bg-slate-100 text-slate-700"
                                  }`}
                                >
                                  {t.status}
                                </span>
                              </div>

                              {t.startDate && (
                                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                  Período solicitado:{" "}
                                  {new Date(t.startDate).toLocaleDateString(
                                    "pt-BR",
                                  )}
                                  {t.endDate &&
                                    ` até ${new Date(t.endDate).toLocaleDateString("pt-BR")}`}
                                </p>
                              )}

                              {/* LGPD: Telefone do solicitante liberado após ACEITE */}
                              {t.status === "ACEITO" && t.requester.phone && (
                                <div className="mt-2 flex items-center gap-2">
                                  <span className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                                    <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                                    WhatsApp do solicitante: {t.requester.phone}
                                  </span>
                                  <a
                                    href={zapUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-md transition"
                                  >
                                    Abrir WhatsApp
                                  </a>
                                </div>
                              )}
                            </div>

                            {/* Ações do Dono do Item */}
                            <div className="flex items-center gap-2">
                              {t.status === "PENDENTE" && (
                                <>
                                  <button
                                    onClick={() =>
                                      handleUpdateStatus(t.id, "ACEITO")
                                    }
                                    className="flex items-center gap-1 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg shadow-sm transition"
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                    Aprovar
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleUpdateStatus(t.id, "RECUSADO")
                                    }
                                    className="flex items-center gap-1 text-xs font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition"
                                  >
                                    <XCircle className="w-4 h-4" />
                                    Recusar
                                  </button>
                                </>
                              )}

                              {t.status === "ACEITO" && (
                                <button
                                  onClick={() =>
                                    handleUpdateStatus(t.id, "CONCLUIDO")
                                  }
                                  className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg shadow-sm transition"
                                >
                                  Marcar Devolução / Concluído
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* ABA 2: MEUS PEDIDOS DE EMPRÉSTIMO FEITOS */
        <div className="space-y-4">
          {myRequests.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-10 text-center max-w-md mx-auto space-y-3">
              <Clock className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800">
                Você ainda não solicitou nenhum item
              </h3>
              <p className="text-xs text-slate-500">
                Acesse o Mural Comunitário para encontrar ferramentas e
                utilidades disponíveis perto de você.
              </p>
            </div>
          ) : (
            myRequests.map((req) => {
              const cleanPhone = req.item.owner.phone
                ? req.item.owner.phone.replace(/\D/g, "")
                : "";
              const whatsappUrl = `https://wa.me/55${cleanPhone}?text=Olá%20${encodeURIComponent(
                req.item.owner.name,
              )},%20minha%20solicitação%20no%20ReUsa%20para%20o%20item%20"${encodeURIComponent(
                req.item.title,
              )}"%20foi%20aceita!%20Quando%20podemos%20combinar%20a%20retirada?`;

              return (
                <div
                  key={req.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-extrabold uppercase px-2.5 py-1 rounded-lg ${
                          req.status === "PENDENTE"
                            ? "bg-amber-100 text-amber-800"
                            : req.status === "ACEITO"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : req.status === "RECUSADO"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {req.status === "PENDENTE" &&
                          "⏳ Aguardando Aprovação do Vizinho"}
                        {req.status === "ACEITO" &&
                          "✅ Aprovado! Contato Liberado"}
                        {req.status === "RECUSADO" && "❌ Pedido Recusado"}
                        {req.status === "CONCLUIDO" && "Concluído / Devolvido"}
                      </span>
                      <span className="text-xs text-slate-400">
                        Solicitado em{" "}
                        {new Date(req.createdAt).toLocaleDateString("pt-BR")}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-slate-900 text-lg">
                      {req.item.title}
                    </h3>

                    <p className="text-xs text-slate-600">
                      Proprietário:{" "}
                      <span className="font-bold">{req.item.owner.name}</span> (
                      {req.item.owner.neighborhood})
                    </p>

                    {/* Regra de LGPD & Contato */}
                    {req.status === "ACEITO" && req.item.owner.phone ? (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 mt-2">
                        <div className="flex items-center gap-2">
                          <PhoneCall className="w-4 h-4 text-emerald-600 animate-pulse" />
                          <span className="text-xs font-extrabold text-emerald-950">
                            Telefone do Dono: {req.item.owner.phone}
                          </span>
                        </div>
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-2 rounded-lg shadow-sm transition inline-flex items-center gap-1.5"
                        >
                          Conversar no WhatsApp
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    ) : req.status === "PENDENTE" ? (
                      <p className="text-[11px] text-slate-500 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        O telefone do vizinho será liberado aqui assim que ele
                        confirmar a solicitação.
                      </p>
                    ) : null}
                  </div>

                  {req.status === "ACEITO" && (
                    <div className="self-end md:self-center">
                      <button
                        onClick={() => handleUpdateStatus(req.id, "CONCLUIDO")}
                        className="text-xs font-bold border border-slate-300 hover:bg-slate-100 text-slate-700 px-4 py-2 rounded-xl transition"
                      >
                        Confirmar Devolução
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
