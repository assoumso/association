/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useAppState } from "../data/StateContext";
import { Loan, LoanRepayment } from "../types";
import { 
  HandCoins, 
  Calendar, 
  User, 
  Check, 
  X, 
  AlertTriangle, 
  CheckCircle2, 
  TableProperties, 
  ArrowUpRight, 
  ArrowDownRight,
  TrendingUp, 
  DollarSign
} from "lucide-react";

export const Prets: React.FC = () => {
  const { 
    loans, 
    members, 
    approveLoan, 
    rejectLoan, 
    repayLoanInstallment, 
    currency,
    currentUser
  } = useAppState();

  const canApprove = currentUser?.role === "ADMIN" || currentUser?.role === "PRESIDENT";
  const canCollect = currentUser?.role === "ADMIN" || currentUser?.role === "TRESORIER";

  const [activeTab, setActiveTab] = useState<"EN_COURS" | "EN_ATTENTE" | "SOLDE">("EN_COURS");
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);
  const [customRefundAmt, setCustomRefundAmt] = useState<Record<string, string>>({});

  const selectedLoan = loans.find((l) => l.id === selectedLoanId);
  const selectedLoanMember = selectedLoan 
    ? members.find((m) => m.id === selectedLoan.memberId) 
    : null;

  const currentTabLoans = loans.filter((l) => l.status === activeTab);

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat("fr-FR").format(amount) + " " + currency;
  };

  const handleRepayInstallment = (loanId: string, repaymentId: string, defAmount: number) => {
    const customAmt = customRefundAmt[repaymentId];
    const amount = customAmt ? Number(customAmt) : defAmount;

    if (isNaN(amount) || amount <= 0) {
      alert("Montant invalide");
      return;
    }

    repayLoanInstallment(loanId, repaymentId, amount);
    // clean input state
    setCustomRefundAmt(prev => {
      const copy = { ...prev };
      delete copy[repaymentId];
      return copy;
    });
  };

  // Math aggregates for loan summary box
  const paidRefundAmount = selectedLoan
    ? selectedLoan.repayments.reduce((sum, r) => sum + Number(r.amountPaid), 0)
    : 0;
  
  const totalInterestExpected = selectedLoan
    ? selectedLoan.amount * (selectedLoan.rate * selectedLoan.durationMonths / 100)
    : 0;

  const totalOutstandingToPay = selectedLoan
    ? selectedLoan.amount + totalInterestExpected - paidRefundAmount
    : 0;

  const refundCompletionPercent = selectedLoan && (selectedLoan.amount + totalInterestExpected) > 0
    ? Math.round((paidRefundAmount / (selectedLoan.amount + totalInterestExpected)) * 100)
    : 0;

  return (
    <div className="space-y-6">
      
      {/* Category Tabs Indicator */}
      <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-xs flex flex-wrap gap-2">
        <button
          onClick={() => { setActiveTab("EN_COURS"); setSelectedLoanId(null); }}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "EN_COURS" 
              ? "bg-slate-900 text-white" 
              : "bg-gray-50 text-gray-500 hover:bg-gray-100"
          }`}
        >
          Prêts en Cours ({loans.filter(l => l.status === "EN_COURS").length})
        </button>
        <button
          onClick={() => { setActiveTab("EN_ATTENTE"); setSelectedLoanId(null); }}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "EN_ATTENTE" 
              ? "bg-slate-900 text-white" 
              : "bg-gray-50 text-gray-500 hover:bg-gray-100"
          }`}
        >
          Crédits en Attente ({loans.filter(l => l.status === "EN_ATTENTE").length})
        </button>
        <button
          onClick={() => { setActiveTab("SOLDE"); setSelectedLoanId(null); }}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "SOLDE" 
              ? "bg-slate-900 text-white" 
              : "bg-gray-50 text-gray-500 hover:bg-gray-100"
          }`}
        >
          Hist. Finalisés ({loans.filter(l => l.status === "SOLDE").length})
        </button>
      </div>

      {/* Main Grid: Listings (Left 1 Col / Dynamic Width) vs Amortisation schedules (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Active tab directory column */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden lg:col-span-1 space-y-4 p-5">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Registre du Crédit Mutuel</h3>
            <p className="text-xs text-gray-400">Cliquez sur une fiche d'emprunt pour inspecter son échéancier de remboursement.</p>
          </div>

          <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
            {currentTabLoans.map((loan) => {
              const member = members.find((m) => m.id === loan.memberId);
              const lateCount = loan.repayments.filter(r => r.status === "RETARD").length;

              return (
                <button
                  key={loan.id}
                  onClick={() => { setSelectedLoanId(loan.id); }}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex flex-col gap-2.5 cursor-pointer ${
                    selectedLoanId === loan.id
                      ? "border-sky-500 bg-sky-50/20"
                      : "border-gray-100 bg-gray-50/50 hover:bg-gray-100/70"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-gray-900 truncate">
                        {member ? `${member.firstName} ${member.lastName}` : "Adhérent"}
                      </h4>
                      <p className="text-[10px] text-gray-400 truncate mt-0.5">{loan.purpose}</p>
                    </div>
                    {lateCount > 0 && (
                      <span className="bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded-sm flex items-center gap-1 text-[9px] font-bold">
                        <AlertTriangle className="size-3" /> RETARDS ({lateCount})
                      </span>
                    )}
                  </div>

                  <div className="flex justify-between items-end border-t border-gray-100 pt-2 text-xs">
                    <div>
                      <span className="text-[10px] text-gray-400">Montant Principal</span>
                      <p className="font-bold text-gray-950 mt-0.5">{formatMoney(loan.amount)}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-gray-400">Intérêt ({loan.rate}%)</span>
                      <p className="font-semibold text-gray-700 mt-0.5">{loan.durationMonths} Mois</p>
                    </div>
                  </div>
                </button>
              );
            })}
            {currentTabLoans.length === 0 && (
              <div className="text-center py-12 text-gray-400 flex flex-col items-center justify-center">
                <HandCoins className="size-8 text-gray-300 mb-2 stroke-1" />
                <p className="text-xs">Aucun dossier dans ce segment.</p>
              </div>
            )}
          </div>
        </div>

        {/* Amortisation interactive schedule details sheet */}
        <div className="lg:col-span-2">
          {selectedLoan ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden p-5 space-y-5 animate-fade-in">
              
              {/* Profile overview */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-gray-100 pb-5">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold">
                    <User className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-slate-900">
                      Fiche de Crédit de {selectedLoanMember ? `${selectedLoanMember.firstName} ${selectedLoanMember.lastName}` : "Adhérent"}
                    </h3>
                    <p className="text-[11px] text-gray-400 mt-0.5 font-medium">Motif : {selectedLoan.purpose}</p>
                  </div>
                </div>

                {/* Workflow decisions triggers */}
                {selectedLoan.status === "EN_ATTENTE" ? (
                  canApprove ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => { rejectLoan(selectedLoan.id); setSelectedLoanId(null); }}
                        className="flex items-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs px-3 py-2 rounded-xl transition-colors cursor-pointer"
                      >
                        <X className="size-4" /> Rejeter
                      </button>
                      <button
                        onClick={() => { approveLoan(selectedLoan.id); setSelectedLoanId(null); }}
                        className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-2 rounded-xl transition-colors cursor-pointer"
                      >
                        <Check className="size-4" /> Approuver & Décaisser
                      </button>
                    </div>
                  ) : (
                    <span className="text-[10px] text-amber-700 bg-amber-50 font-semibold px-2.5 py-1.5 border border-amber-100 rounded-lg">
                      🔒 Approbation réservée au Président & Administrateur
                    </span>
                  )
                ) : (
                  <span className={`px-3 py-1 text-xs font-bold rounded-lg ${
                    selectedLoan.status === "EN_COURS" 
                      ? "bg-sky-50 text-sky-700" 
                      : "bg-emerald-50 text-emerald-700"
                  }`}>
                    {selectedLoan.status === "EN_COURS" ? "CRÉDIT ACTIF" : "CRÉDIT INTÉGRALEMENT REMBOURSÉ"}
                  </span>
                )}
              </div>

              {/* Dynamic stats values bar */}
              {selectedLoan.status !== "EN_ATTENTE" && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs">
                  <div>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase">Total à Rembourser</span>
                    <p className="font-bold text-slate-900 mt-1">{formatMoney(selectedLoan.amount + totalInterestExpected)}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase">Déjà Restitué</span>
                    <p className="font-bold text-emerald-600 mt-1">{formatMoney(paidRefundAmount)}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase">Solde Restant Du</span>
                    <p className="font-bold text-rose-600 mt-1">{formatMoney(totalOutstandingToPay)}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase">Progression</span>
                    <p className="font-bold text-indigo-600 mt-1">{refundCompletionPercent}% réglé</p>
                  </div>
                </div>
              )}

              {/* Installments registry table */}
              {selectedLoan.status !== "EN_ATTENTE" ? (
                <div className="space-y-3">
                  <h4 className="font-bold text-xs text-gray-900 pt-2 flex items-center gap-1.5">
                    <TableProperties className="size-4 text-indigo-500" />
                    Tableau de Bord des Échéances de Prêt
                  </h4>

                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-semibold uppercase text-[9px] tracking-wider">
                          <th className="py-2.5 px-3">Mensualité N°</th>
                          <th className="py-2.5 px-3">Date d'Échéance</th>
                          <th className="py-2.5 px-3">Montant Échu</th>
                          <th className="py-2.5 px-3">Montant Remboursé</th>
                          <th className="py-2.5 px-3 text-right">Rembourser</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 text-gray-700">
                        {selectedLoan.repayments.map((rep, index) => (
                          <tr key={rep.id} className="hover:bg-slate-50/20">
                            <td className="py-3 px-3 font-semibold text-gray-900">Mois {index + 1}</td>
                            <td className="py-3 px-3 font-medium text-gray-400">{rep.dueDate}</td>
                            <td className="py-3 px-3 font-bold text-gray-900">{formatMoney(rep.amountDue)}</td>
                            <td className="py-3 px-3">
                              <span className={`px-2 py-0.5 text-[9px] font-bold rounded-sm ${
                                rep.status === "PAYE" 
                                  ? "bg-emerald-50 text-emerald-700" 
                                  : rep.status === "RETARD"
                                  ? "bg-rose-50 text-rose-700 animate-pulse"
                                  : "bg-gray-50 text-gray-600"
                              }`}>
                                {rep.status === "PAYE" 
                                  ? `PAYÉ (${formatMoney(rep.amountPaid)})` 
                                  : rep.status === "RETARD" 
                                  ? `RETARD` 
                                  : `NON ENCORE REGLÉ`}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              {rep.status === "PAYE" ? (
                                <span className="text-emerald-600 text-[10px] font-bold inline-flex items-center gap-1">
                                  <CheckCircle2 className="size-3.5" /> Soldé
                                </span>
                              ) : canCollect ? (
                                <div className="flex items-center justify-end gap-1.5">
                                  <input
                                    type="number"
                                    placeholder={String(rep.amountDue - rep.amountPaid)}
                                    value={customRefundAmt[rep.id] || ""}
                                    onChange={(e) => setCustomRefundAmt(prev => ({ ...prev, [rep.id]: e.target.value }))}
                                    className="w-16 px-1.5 py-1 bg-gray-50 border border-gray-200 rounded-md text-[11px] text-right font-semibold focus:outline-hidden"
                                  />
                                  <button
                                    onClick={() => handleRepayInstallment(selectedLoan.id, rep.id, rep.amountDue - rep.amountPaid)}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-2.5 py-1 rounded-md text-[10px] transition-colors cursor-pointer"
                                  >
                                    Encaisser
                                  </button>
                                </div>
                              ) : (
                                <span className="text-gray-400 font-medium italic text-[11px] bg-slate-50 px-2 rounded border border-gray-100">
                                  Non soldé
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="p-10 text-center border border-dashed border-gray-100 rounded-2xl text-slate-400 bg-slate-50/50 flex flex-col items-center justify-center">
                  <AlertTriangle className="size-10 text-amber-500 stroke-1 mb-2 animate-bounce" />
                  <h4 className="font-bold text-gray-900 text-xs">Examen des Demandes de Crédit</h4>
                  <p className="max-w-[340px] text-[11px] text-gray-400 mt-1 mx-auto">
                    Cette demande de prêt d'un solde de <strong className="font-bold text-gray-800">{formatMoney(selectedLoan.amount)}</strong> avec un taux préférentiel d'entraide de <strong className="font-bold text-gray-800">{selectedLoan.rate}%</strong> est soumise à la délibération du comité administratif.
                  </p>
                </div>
              )}

            </div>
          ) : (
            <div className="bg-gray-50/50 border border-dashed border-gray-200 rounded-2xl p-8 text-center h-[400px] flex flex-col justify-center items-center text-gray-400">
              <TableProperties className="size-12 text-gray-300 stroke-1 mb-3" />
              <h3 className="font-bold text-gray-700 text-xs col">Cahier d'Amortissement</h3>
              <p className="text-[11px] text-gray-400 max-w-[200px] mx-auto mt-1">
                Sélectionnez un emprunt actif dans le registre à gauche pour inspecter ses versements périodiques.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
