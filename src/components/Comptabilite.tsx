/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useAppState } from "../data/StateContext";
import { TransactionCategory, TransactionType } from "../types";
import { 
  FileSpreadsheet, 
  ArrowUpRight, 
  ArrowDownRight, 
  Search, 
  Plus, 
  Download, 
  BookOpen, 
  TrendingUp, 
  Inbox,
  Filter
} from "lucide-react";

export const Comptabilite: React.FC = () => {
  const { transactions, addManualTransaction, currency, currentUser } = useAppState();

  const canPostTransactions = currentUser?.role === "ADMIN" || currentUser?.role === "TRESORIER";

  const [searchLedger, setSearchLedger] = useState("");
  const [filterType, setFilterType] = useState<string>("TOUS");
  const [filterCategory, setFilterCategory] = useState<string>("TOUS");

  // Manual entry states
  const [showAddTx, setShowAddTx] = useState(false);
  const [txDesc, setTxDesc] = useState("");
  const [txType, setTxType] = useState<TransactionType>("RECETTE");
  const [txCategory, setTxCategory] = useState<TransactionCategory>("OPERATIONS");
  const [txAmount, setTxAmount] = useState("");

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat("fr-FR").format(amount) + " " + currency;
  };

  // Calculations
  const bkReceipts = transactions
    .filter((t) => t.type === "RECETTE")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const bkExpenditures = transactions
    .filter((t) => t.type === "DEPENSE")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const bkTreasury = bkReceipts - bkExpenditures;

  // Filter accounts
  const filteredTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .filter((t) => {
      const matchesSearch = t.description.toLowerCase().includes(searchLedger.toLowerCase()) || 
        t.category.toLowerCase().includes(searchLedger.toLowerCase());
      
      const matchesType = filterType === "TOUS" || t.type === filterType;
      const matchesCategory = filterCategory === "TOUS" || t.category === filterCategory;

      return matchesSearch && matchesType && matchesCategory;
    });

  const handlePostManualTx = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(txAmount);
    if (!txDesc || isNaN(amount) || amount <= 0) {
      alert("Entrez des valeurs valides");
      return;
    }

    addManualTransaction({
      description: txDesc,
      type: txType,
      category: txCategory,
      amount,
    });

    setTxDesc("");
    setTxAmount("");
    setShowAddTx(false);
  };

  // 4. Excel CSV Export Builder
  const handleExportCSV = () => {
    const headers = ["ID", "Date", "Description", "Type", "Categorie", `Montant (${currency})`];
    const rows = transactions.map((t) => [
      t.id,
      t.date,
      `"${t.description.replace(/"/g, '""')}"`,
      t.type,
      t.category,
      t.amount,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Grand_Livre_Comptable_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Category statistics distribution (SVG Doughnut Chart calculations)
  const categorySummary: Record<string, number> = {};
  transactions.forEach((current) => {
    const amt = Number(current.amount);
    categorySummary[current.category] = (categorySummary[current.category] || 0) + amt;
  });

  let totalCatSum = 0;
  Object.keys(categorySummary).forEach((k) => {
    totalCatSum += categorySummary[k];
  });

  return (
    <div className="space-y-6">
      
      {/* Financial aggregate counts banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-gray-400 uppercase">Fonds Collectés (Recettes)</span>
          <h3 className="text-xl font-bold text-emerald-600 tracking-tight mt-2">{formatMoney(bkReceipts)}</h3>
          <p className="text-[10px] text-gray-400 mt-1">Cotisations, remboursements de crédits, dons d'entraide</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-gray-400 uppercase">Fonds Sortants (Dépenses)</span>
          <h3 className="text-xl font-bold text-rose-600 tracking-tight mt-2">{formatMoney(bkExpenditures)}</h3>
          <p className="text-[10px] text-gray-400 mt-1">Déboursement de micro-crédits, fonctionnement logistique</p>
        </div>

        <div className="bg-indigo-950 p-5 rounded-2xl text-white flex flex-col justify-between">
          <span className="text-[10px] font-bold text-indigo-300 uppercase">Disponibilité Bancaire Actuelle</span>
          <h3 className="text-xl font-bold text-white tracking-tight mt-2">{formatMoney(bkTreasury)}</h3>
          <p className="text-[10px] text-indigo-200 mt-1">Solde net de trésorerie disponible en caisse</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Ledger general list (2 Cols Width) */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden lg:col-span-2">
          
          <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <h2 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                <BookOpen className="size-4 text-indigo-500" /> Grand Livre des Opérations Comptables
              </h2>
              <p className="text-xs text-gray-400">Consultation analytique et historique du journal d'encaissements.</p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchLedger}
                onChange={(e) => setSearchLedger(e.target.value)}
                className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs w-32 focus:outline-hidden text-gray-800"
              />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600"
              >
                <option value="TOUS">Tous Types</option>
                <option value="RECETTE">RECETTES</option>
                <option value="DEPENSE">DÉPENSES</option>
              </select>
              <button
                onClick={handleExportCSV}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="size-3.5" /> Excel
              </button>
            </div>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Libellé de l'opération</th>
                  <th className="py-2.5 px-4">Rubrique</th>
                  <th className="py-2.5 px-4 text-right">Crédit (+) / Débit (-)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-gray-700">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 text-gray-400 font-medium">{tx.date}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">{tx.description}</div>
                      <span className="text-[9px] text-gray-400 mt-0.5 inline-block">ID: {tx.id}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[10px] bg-slate-100 text-slate-800 px-2 py-0.5 rounded-md font-semibold font-mono">
                        {tx.category}
                      </span>
                    </td>
                    <td className={`py-3 px-4 text-right font-bold ${
                      tx.type === "RECETTE" ? "text-emerald-600" : "text-rose-600"
                    }`}>
                      {tx.type === "RECETTE" ? "+" : "-"} {formatMoney(tx.amount)}
                    </td>
                  </tr>
                ))}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-gray-400">
                      <Inbox className="size-8 mx-auto text-gray-300 mb-2 stroke-1" />
                      Aucune ligne d'écriture ne correspond aux critères.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Analytics Allocation & Manual Adjustment inputs (1 Col width) */}
        <div className="space-y-6">
          
          {/* Dynamic Category distribution panel */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Distribution Budgétaire</h3>
              <p className="text-xs text-gray-400">Répartition quantitative des différents postes d'activité.</p>
            </div>

            <div className="space-y-3.5">
              {Object.entries(categorySummary).map(([category, value]) => {
                const percent = totalCatSum > 0 ? Math.round((value / totalCatSum) * 100) : 0;
                return (
                  <div key={category} className="text-xs">
                    <div className="flex justify-between font-semibold text-gray-700 mb-1">
                      <span className="capitalize">{category.toLowerCase().replace('_', ' ')}</span>
                      <span>{percent}% ({formatMoney(value)})</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-sky-500 h-2 rounded-full transition-all" 
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick manual booking controller */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5">
            {!canPostTransactions ? (
              <div className="text-[11px] text-gray-500 bg-slate-50 border border-slate-200/60 p-4 rounded-xl font-medium leading-relaxed">
                🔒 <strong>Lecture Seule :</strong> Votre rôle actuel (<strong>{currentUser?.role}</strong>) ne vous autorise pas à saisir de nouvelles écritures comptables manuelles ou ajuster la caisse générale. <span className="text-gray-400">Ces écritures sont réservées au Trésorier et à l'Administrateur.</span>
              </div>
            ) : !showAddTx ? (
              <button
                onClick={() => setShowAddTx(true)}
                className="w-full p-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Plus className="size-4" /> Passer une Écriture Manuelle
              </button>
            ) : (
              <form onSubmit={handlePostManualTx} className="space-y-3.5 text-xs">
                <div className="flex justify-between items-center pb-2.5 border-b border-gray-100">
                  <span className="font-bold text-gray-800 uppercase">Nouvelle Écriture Comptable</span>
                  <button
                    type="button"
                    onClick={() => setShowAddTx(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    Annuler
                  </button>
                </div>

                <div>
                  <label className="text-gray-400 text-[10px] uppercase font-bold">Libellé d'opération</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Frais d'impression, Dons reçus..."
                    value={txDesc}
                    onChange={(e) => setTxDesc(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 mt-1 rounded-lg text-xs text-gray-800 focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-gray-400 text-[10px] uppercase font-bold">Type de flux</label>
                    <select
                      value={txType}
                      onChange={(e) => setTxType(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 p-2 mt-1 rounded-lg text-xs font-semibold text-gray-700"
                    >
                      <option value="RECETTE">Recette (+)</option>
                      <option value="DEPENSE">Dépense (-)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-gray-400 text-[10px] uppercase font-bold">Catégorie</label>
                    <select
                      value={txCategory}
                      onChange={(e) => setTxCategory(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 p-2 mt-1 rounded-lg text-xs text-gray-700"
                    >
                      <option value="DON">Don</option>
                      <option value="OPERATIONS">Frais Généraux</option>
                      <option value="EVENEMENT">Événements</option>
                      <option value="AUTRE">Autre</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 text-[10px] uppercase font-bold">Montant en ({currency})</label>
                  <input
                    type="number"
                    required
                    placeholder="Montant nominal..."
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 mt-1 rounded-lg text-xs font-bold text-slate-800 text-right"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-850 text-white p-3 rounded-xl font-bold transition-all cursor-pointer"
                >
                  Valider / Émarger au Grand Livre
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
