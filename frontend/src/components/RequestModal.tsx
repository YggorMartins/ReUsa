import React, { useState } from "react";
import { Item } from "../types";
import { api } from "../services/api";
import { X, Calendar, ShieldCheck, HeartHandshake } from "lucide-react";

interface RequestModalProps {
  item: Item | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const RequestModal: React.FC<RequestModalProps> = ({
  item,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.post("/transactions", {
        itemId: item.id,
        startDate: startDate ? new Date(startDate).toISOString() : undefined,
        endDate: endDate ? new Date(endDate).toISOString() : undefined,
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Não foi possível enviar a solicitação. Tente novamente."
      );
    } finally {
      setLoading(false);
    }
  };

  const actionText =
    item.type === "EMPRESTIMO"
      ? "Solicitar Empréstimo"
      : item.type === "DOACAO"
      ? "Solicitar Doação"
      : "Propor Troca";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100">
        
        {/* Fechar */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <div className="w-12 h-12 bg-sky-100 text-sky-700 rounded-2xl flex items-center justify-center mb-3">
            <HeartHandshake className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h2 className="text-xl font-black text-slate-900">
            {actionText}
          </h2>
          <p className="text-sm font-semibold text-emerald-700 mt-1">
            "{item.title}"
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Anunciado por <span className="font-bold text-slate-700">{item.owner.name}</span> ({item.owner.neighborhood})
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {item.type === "EMPRESTIMO" && (
            <div className="space-y-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span>Período Estimado de Uso:</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">
                    Data Retirada
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">
                    Data Devolução
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-950">
              <p className="font-bold">Como funciona o contato?</p>
              <p className="text-[11px] text-emerald-800 leading-relaxed mt-0.5">
                Assim que {item.owner.name} aprovar este pedido, o número de WhatsApp de vocês dois será liberado mutuamente para combinarem o local de entrega no bairro.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-slate-200 rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-50 transition"
            >
              Voltar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md shadow-emerald-600/30 transition disabled:opacity-50"
            >
              {loading ? "Enviando..." : "Confirmar Solicitação"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

