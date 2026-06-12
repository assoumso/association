/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useAppState } from "../data/StateContext";
import { 
  TrendingUp, 
  Users, 
  Wallet, 
  HandCoins, 
  Calendar, 
  BellRing, 
  ArrowUpRight, 
  ArrowDownRight, 
  UserPlus, 
  Coins, 
  Plus, 
  Vote,
  FileSpreadsheet
} from "lucide-react";

interface DashboardProps {
  onNavigate: (tab: string) => void;
  openAddMemberModal: () => void;
  openAddLoanModal: () => void;
  openAddCampaignModal: () => void;
  openAddAssemblyModal: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  onNavigate, 
  openAddMemberModal,
  openAddLoanModal,
  openAddCampaignModal,
  openAddAssemblyModal
}) => {
  const { transactions, members, loans, campaigns, contributions, currency, currentUser } = useAppState();

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 0 }).format(amount) + " " + currency;
  };

  // 1. MEMBRE RESTRICTED VIEW OR EXCLUSIVE ACCÈS
  if (currentUser?.role === "MEMBRE") {
    if (!currentUser.associatedMemberId) {
      return (
        <div className="bg-white border border-gray-150 rounded-2xl p-8 text-center max-w-lg mx-auto my-12 shadow-xs">
          <div className="size-14 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 mx-auto select-none">
            <BellRing className="size-7" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 uppercase mt-4">Fiche d’Adhérent Non Associée</h3>
          <p className="text-xs text-gray-400 leading-relaxed mt-2.5">
            Votre compte d'accès de simulation <strong>{currentUser.username}</strong> est configuré avec le rôle <strong>MEMBRE SIMPLE</strong>, mais aucun dossier d’adhérent actif ne lui est associé.
          </p>
          <div className="text-xs text-indigo-600 bg-indigo-50/50 border border-indigo-100 p-3.5 rounded-xl font-semibold mt-6 text-left leading-relaxed">
            💡 <strong>Comment résoudre :</strong> Échangez votre session vers le rôle <strong>ADMINISTRATEUR</strong> (en haut à droite), rendez-vous dans le menu <em>"Configuration & Profil"</em> sous l'onglet <strong>"Utilisateurs"</strong> et affectez un adhérent existant à votre compte (ex: Amadou Diallo).
          </div>
        </div>
      );
    }

    const matchedMember = members.find(m => m.id === currentUser.associatedMemberId);

    if (!matchedMember) {
      return (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center max-w-lg mx-auto my-12">
          <h3 className="text-sm font-bold text-rose-600">Dossier Introuvable</h3>
          <p className="text-xs text-gray-500 mt-2">Le dossier d'adhérent lié à votre compte n'existe plus dans le registre de cette association.</p>
        </div>
      );
    }

    // Filter payments, campaigns and loans for this member
    const myContributions = contributions.filter(c => c.memberId === matchedMember.id);
    const myLoans = loans.filter(l => l.memberId === matchedMember.id);
    const myActiveLoan = myLoans.find(l => l.status === "EN_COURS");

    // Aggregate contributions
    const myTotalPaidCotisations = myContributions
      .filter(c => c.status === "PAYE" || c.status === "PARTIEL")
      .reduce((sum, c) => sum + Number(c.amountPaid), 0);

    const myDuesCotisationsCount = myContributions.filter(c => c.status === "NON_PAYE" || c.status === "PARTIEL").length;
    
    // Aggregates loans capital remaining
    const myOutstandingLoanCapital = myActiveLoan ? (
      myActiveLoan.amount - myActiveLoan.repayments.reduce((sum, r) => sum + Number(r.amountPaid), 0)
    ) : 0;

    // Next repayment
    const nextRepayment = myActiveLoan?.repayments.find(r => r.status === "A_ECHEANCE" || r.status === "RETARD");

    return (
      <div className="space-y-6">
        {/* Welcome message display bar */}
        <div className="relative bg-slate-900 overflow-hidden text-white p-6 rounded-2xl shadow-md border border-slate-800">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-sky-500/10 text-sky-400 border border-sky-500/15 font-bold font-mono text-[9px] uppercase px-2 py-0.5 rounded-md">Portail Adhérent Sécurisé</span>
                <span className="text-[10px] text-slate-400 font-mono">Dossier: #{matchedMember.matricule}</span>
              </div>
              <h2 className="text-lg font-bold text-white mt-1.5">👋 Bonjour, {matchedMember.firstName} {matchedMember.lastName} !</h2>
              <p className="text-slate-300 text-xs mt-1">Vous êtes connecté sur l’Espace Adhérant de la mutuelle. Suivez vos encours, remboursements et cotisations en toute transparence.</p>
            </div>
            
            <div className={`px-4 py-2 rounded-xl text-center shadow-sm text-xs font-bold leading-none shrink-0 ${
              matchedMember.status === "A_JOUR" 
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
            }`}>
              <span className="text-[9px] uppercase block tracking-wider opacity-60">Votre Situation</span>
              <span className="mt-1 block text-[11px] uppercase tracking-wide">
                {matchedMember.status === "A_JOUR" ? "🟢 À Jour de Caisse" : "⚠️ En Retard de Caisse"}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic customized KPI Cards grid for single member */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Vos Cotisations Payées</span>
            <div className="flex justify-between items-center mt-3">
              <h3 className="text-xl font-bold text-slate-850">{formatMoney(myTotalPaidCotisations)}</h3>
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                <TrendingUp className="size-4" />
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Demandes en Attente</span>
            <div className="flex justify-between items-center mt-3">
              <h3 className="text-xl font-bold text-slate-850">
                {myDuesCotisationsCount} <span className="text-xs font-normal text-gray-400">campagne(s)</span>
              </h3>
              <div className={`p-2 rounded-lg ${myDuesCotisationsCount > 0 ? "bg-amber-50 text-amber-600" : "bg-gray-50 text-gray-400"}`}>
                <BellRing className="size-4" />
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Capital Prêt Restant</span>
            <div className="flex justify-between items-center mt-3">
              <h3 className="text-xl font-bold text-slate-850">{formatMoney(myOutstandingLoanCapital)}</h3>
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                <HandCoins className="size-4" />
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Prochaine Échéance Prêt</span>
            <div className="flex justify-between items-center mt-3">
              <h3 className="text-sm font-bold text-slate-850 text-slate-800">
                {nextRepayment ? formatMoney(nextRepayment.amountDue) : "Aucune Échéance"}
              </h3>
              <span className="text-[9px] text-gray-500 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded-sm">
                {nextRepayment ? nextRepayment.dueDate : "À jour"}
              </span>
            </div>
          </div>
        </div>

        {/* Dashboard inner detail layout split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel: My Contributions registry (2 columns span) */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 lg:col-span-2 shadow-xs space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-800 tracking-wide">💼 Registre Individuel de vos Cotisations</h3>
              <p className="text-[11px] text-gray-450 text-gray-400 leading-tight">Consultez l'historique complet de vos appels de fonds et versements de cotisations.</p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider select-none border-b border-gray-100">
                    <th className="p-3">Campagne de Cotisation</th>
                    <th className="p-3">Montant Demandé</th>
                    <th className="p-3">Montant Versé</th>
                    <th className="p-3">Date Prévue</th>
                    <th className="p-3">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-slate-700">
                  {myContributions.map((c) => {
                    const linkedCamp = campaigns.find(camp => camp.id === c.campaignId);
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-800">
                          {linkedCamp?.title || "Cotisation Solidaire"}
                        </td>
                        <td className="p-3 font-medium">{formatMoney(linkedCamp?.amount || 0)}</td>
                        <td className="p-3 font-bold text-emerald-600">{formatMoney(c.amountPaid)}</td>
                        <td className="p-3 font-mono text-[11px] text-slate-500">{linkedCamp?.dueDate || "-"}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase ${
                            c.status === "PAYE" 
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                              : c.status === "PARTIEL" 
                              ? "bg-orange-50 text-orange-700 border border-orange-100" 
                              : "bg-rose-50 text-rose-700 border border-rose-100"
                          }`}>
                            {c.status === "PAYE" ? "Réglé" : c.status === "PARTIEL" ? "Partiel" : "Non payé"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {myContributions.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-6 text-gray-450 text-gray-400 font-semibold text-xs">Aucune cotisation enregistrée.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right panel: Active Loan & Quick Info widget (1 column span) */}
          <div className="space-y-4 lg:col-span-1">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <div>
                <h3 className="text-xs font-bold uppercase text-slate-800 tracking-wide">📊 Votre Contrat de Prêt Actif</h3>
                <p className="text-[11px] text-gray-400 mt-0.5 leading-tight">Consultez l'historique et les mensualités de remboursement planifiées.</p>
              </div>

              {myActiveLoan ? (
                <div className="space-y-4">
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400 font-semibold">Montant Initial :</span>
                      <strong className="text-slate-800 font-bold">{formatMoney(myActiveLoan.amount)}</strong>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400 font-semibold">Intérêt ({myActiveLoan.rate}%) :</span>
                      <strong className="text-indigo-600 font-bold">+{formatMoney(myActiveLoan.amount * (myActiveLoan.rate / 100))}</strong>
                    </div>
                    <div className="flex justify-between text-xs border-t border-slate-150 pt-2 mt-2 border-slate-200">
                      <span className="text-gray-800 font-semibold">Détails :</span>
                      <span className="text-[10px] text-slate-500 font-semibold bg-white border border-gray-100 px-1.5 py-0.2 rounded-md">Prêt sur {myActiveLoan.durationMonths} Mois</span>
                    </div>
                  </div>

                  {/* progress bar */}
                  <div>
                    <div className="flex justify-between text-[10px] text-gray-400 font-semibold px-0.5 pb-1">
                      <span>Remboursé : {formatMoney(myActiveLoan.repayments.reduce((sum, r) => sum + Number(r.amountPaid), 0))}</span>
                      <span className="text-indigo-600 font-bold">Reste : {formatMoney(myOutstandingLoanCapital)}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-indigo-600 h-2 rounded-full transition-all"
                        style={{
                          width: `${Math.round(
                            (myActiveLoan.repayments.reduce((sum, r) => sum + Number(r.amountPaid), 0) / 
                            (myActiveLoan.amount * (1 + myActiveLoan.rate/100))) * 100
                          )}%`
                        }}
                      ></div>
                    </div>
                  </div>

                  {/* Mensualities small table view */}
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider mt-2.5">Mensualités Prévues</span>
                    <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1">
                      {myActiveLoan.repayments.map((rep) => (
                        <div key={rep.id} className="bg-white border border-slate-100 hover:border-slate-150 p-2 rounded-lg flex justify-between items-center text-[11px]">
                          <div>
                            <span className="font-semibold text-slate-700">Mensualité N°{rep.installmentNumber}</span>
                            <span className="text-[9px] text-gray-400 block">{rep.dueDate}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-extrabold text-slate-800 block">{formatMoney(rep.amountDue)}</span>
                            <span className={`text-[8px] font-bold px-1.5 rounded-sm inline-block mt-0.5 ${
                              rep.status === "PAYE" 
                                ? "bg-emerald-50 text-emerald-600" 
                                : rep.status === "RETARD" 
                                ? "bg-rose-50 text-rose-500" 
                                : "bg-slate-50 text-slate-500"
                            }`}>
                              {rep.status === "PAYE" ? "Réglé" : rep.status === "RETARD" ? "Retard" : "À échoir"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 text-center text-xs text-gray-400 leading-relaxed font-semibold">
                  🌿 Vous n'avez aucun contrat d’emprunt de mutuelle en cours.
                </div>
              )}
            </div>

            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl p-4 space-y-2 select-none">
              <span className="text-[10px] font-mono font-bold uppercase text-indigo-755 text-indigo-700 flex items-center gap-1.5">
                💡 Solidarité & Entraide
              </span>
              <p className="text-[11px] text-slate-650 text-slate-600 leading-normal font-medium">
                Besoin d'un secours exceptionnel ou d'un prêt de trésorerie à taux réduit pour financer vos projets ? Formulez votre demande d'octroi directement auprès du Président de la mutuelle.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 1. Calculations
  const totalInflows = transactions
    .filter((t) => t.type === "RECETTE")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalOutflows = transactions
    .filter((t) => t.type === "DEPENSE")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const currentTreasury = totalInflows - totalOutflows;

  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.status === "A_JOUR").length;
  const activePercentage = totalMembers > 0 ? Math.round((activeMembers / totalMembers) * 100) : 0;

  const activeLoansCount = loans.filter((l) => l.status === "EN_COURS").length;
  const totalLoanOutstanding = loans
    .filter((l) => l.status === "EN_COURS")
    .reduce((sum, l) => {
      const paid = l.repayments.reduce((pSum, r) => pSum + Number(r.amountPaid), 0);
      const totalToPay = l.repayments.reduce((pSum, r) => pSum + Number(r.amountDue), 0);
      return sum + (totalToPay - paid);
    }, 0);

  // Contributions collection rate
  const totalContributionsExpected = campaigns.reduce((sum, c) => sum + (c.amount * totalMembers), 0);
  const totalContributionsCollected = contributions.reduce((sum, c) => sum + Number(c.amountPaid), 0);
  const contributionRecoveryRate = totalContributionsExpected > 0 
    ? Math.round((totalContributionsCollected / totalContributionsExpected) * 100) 
    : 0;

  // Alerts Count
  const unpaidDuesCount = contributions.filter((c) => c.status === "NON_PAYE" || c.status === "PARTIEL").length;
  const delayedRepaymentsCount = loans.reduce((sum, l) => {
    return sum + l.repayments.filter((r) => r.status === "RETARD").length;
  }, 0);

  // Recents Transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Top Banner Alert Notice */}
      {(unpaidDuesCount > 0 || delayedRepaymentsCount > 0) && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl flex items-start gap-3 shadow-xs animate-fade-in animate-duration-300">
          <BellRing className="text-amber-600 size-5 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-amber-800 font-semibold text-sm">Système d'Alertes de Paiement Actif</h3>
            <p className="text-amber-700 text-xs mt-1">
              Des retards de paiement ont été signalés : <strong className="font-bold">{unpaidDuesCount}</strong> cotisations en attente et <strong className="font-bold">{delayedRepaymentsCount}</strong> mensualités de prêt en souffrance.
            </p>
          </div>
          <button 
            onClick={() => onNavigate("alerts")}
            className="text-amber-800 hover:text-amber-900 font-medium text-xs underline shrink-0 transition-colors"
          >
            Gérer les relances
          </button>
        </div>
      )}

      {/* Main KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Treasury Card */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all group duration-300">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Trésorerie Globale</span>
            <div className="p-2.5 bg-sky-50 text-sky-600 rounded-xl group-hover:scale-110 transition-transform">
              <Wallet className="size-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{formatMoney(currentTreasury)}</h3>
            <div className="flex items-center gap-1.5 mt-2.5 text-xs">
              <span className="flex items-center text-emerald-600 font-medium bg-emerald-50 px-1.5 py-0.5 rounded-sm">
                <ArrowUpRight className="size-3.5 inline" /> {formatMoney(totalInflows)}
              </span>
              <span className="text-gray-400">recettes totales</span>
            </div>
          </div>
        </div>

        {/* Adhérents Card */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all group duration-300">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Adhérents Actifs</span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-110 transition-transform">
              <Users className="size-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-gray-900 tracking-tight">
              {activeMembers} <span className="text-sm font-normal text-gray-400">/ {totalMembers}</span>
            </h3>
            <div className="mt-2.5">
              <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-1.5 rounded-full transition-all duration-1000" 
                  style={{ width: `${activePercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-gray-400 mt-1.5">
                <span>Profils à jour</span>
                <span className="font-semibold text-emerald-600">{activePercentage}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Encours de Prêts Card */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all group duration-300">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Prêts Actifs (Encours)</span>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-110 transition-transform">
              <HandCoins className="size-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{formatMoney(totalLoanOutstanding)}</h3>
            <div className="flex items-center gap-1.5 mt-2.5 text-xs">
              <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md font-semibold text-[11px]">
                {activeLoansCount} prêts en cours
              </span>
              <span className="text-gray-400">remboursements programmés</span>
            </div>
          </div>
        </div>

        {/* Recouvrement Cotisations Card */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all group duration-300">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recouvrement Cotisations</span>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl group-hover:scale-110 transition-transform">
              <TrendingUp className="size-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{contributionRecoveryRate}%</h3>
            <div className="mt-2.5">
              <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-amber-500 h-1.5 rounded-full transition-all duration-1000" 
                  style={{ width: `${contributionRecoveryRate}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-gray-400 mt-1.5">
                <span>Collecté : {formatMoney(totalContributionsCollected)}</span>
                <span className="font-semibold text-amber-600">Cible : {formatMoney(totalContributionsExpected)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Shortcuts Panel */}
      <div className="bg-gray-900 text-white p-5 rounded-2xl shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-md font-bold text-white">Menu d'Actions Rapides</h3>
            <p className="text-gray-400 text-xs mt-0.5">Enregistrez de nouvelles entités ou opérations comptables instantanément.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={openAddMemberModal}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <UserPlus className="size-4" />
              Nouveau Membre
            </button>
            <button 
              onClick={openAddCampaignModal}
              className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <Coins className="size-4" />
              Collecte Cotisations
            </button>
            <button 
              onClick={openAddLoanModal}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <HandCoins className="size-4" />
              Attribuer Prêt
            </button>
            <button 
              onClick={openAddAssemblyModal}
              className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <Vote className="size-4" />
              Programmer AG
            </button>
          </div>
        </div>
      </div>

      {/* Analytics trend and General activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Treasury Evolution SVG Graphic (2 columns size) */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 lg:col-span-2 shadow-xs">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Évolution de la Caisse & Trésorerie</h3>
              <p className="text-xs text-gray-400">Représentation chronologique de la liquidité nette (en {currency})</p>
            </div>
            <span className="text-[11px] bg-sky-50 text-sky-700 font-semibold px-2 py-1 rounded-md">Temps Réel</span>
          </div>

          {/* Custom SVG Line Chart */}
          <div className="relative h-60 w-full bg-slate-50/50 rounded-xl border border-dashed border-slate-100 p-2 flex flex-col justify-end">
            <svg viewBox="0 0 500 200" className="w-full h-48 overflow-visible" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.00" />
                </linearGradient>
              </defs>
              {/* Horizontal gridlines */}
              <line x1="0" y1="50" x2="500" y2="50" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4" />
              <line x1="0" y1="100" x2="500" y2="100" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4" />
              <line x1="0" y1="150" x2="500" y2="150" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4" />

              {/* Path Area */}
              <path
                d="M 10 170 Q 100 120, 200 135 T 350 110 T 490 60 L 490 190 L 10 190 Z"
                fill="url(#chartGrad)"
              />
              {/* Spline stroke */}
              <path
                d="M 10 170 Q 100 120, 200 135 T 350 110 T 490 60"
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Data Node highlights */}
              <circle cx="10" cy="170" r="5" fill="#ffffff" stroke="#0ea5e9" strokeWidth="2.5" />
              <circle cx="130" cy="140" r="5" fill="#ffffff" stroke="#0ea5e9" strokeWidth="2.5" />
              <circle cx="260" cy="125" r="5" fill="#ffffff" stroke="#0ea5e9" strokeWidth="2.5" />
              <circle cx="390" cy="95" r="5" fill="#ffffff" stroke="#0ea5e9" strokeWidth="2.5" />
              <circle cx="490" cy="60" r="5.5" fill="#0ea5e9" />

              {/* Floating Node value tooltip */}
              <g transform="translate(420, 30)">
                <rect width="75" height="20" rx="4" fill="#0f172a" />
                <text x="37" y="13" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
                  {formatMoney(currentTreasury)}
                </text>
              </g>
            </svg>
            
            {/* Legend indicators */}
            <div className="flex justify-between text-[11px] text-gray-400 px-3 pt-2 border-t border-slate-100">
              <span>Janvier (Initial)</span>
              <span>Mars (AGO Rentrée)</span>
              <span>Mai</span>
              <span className="font-semibold text-gray-800">Juin (Actuel)</span>
            </div>
          </div>
        </div>

        {/* Recent Bookkeeping Ledger Transactions Panel (1 column) */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-gray-900">Mouvements Récents</h3>
            <button 
              onClick={() => onNavigate("accounting")}
              className="text-indigo-600 hover:text-indigo-700 font-semibold text-xs transition-colors cursor-pointer"
            >
              Tout voir
            </button>
          </div>

          <div className="space-y-3.5 flex-1 overflow-y-auto max-h-[250px] pr-1">
            {recentTransactions.map((tx) => (
              <div key={tx.id} className="flex justify-between items-center gap-4 text-xs">
                <div className="flex gap-2.5 items-center min-w-0">
                  <div className={`p-2 rounded-lg shrink-0 ${
                    tx.type === "RECETTE" 
                      ? "bg-emerald-50 text-emerald-600" 
                      : "bg-rose-50 text-rose-600"
                  }`}>
                    {tx.type === "RECETTE" ? (
                      <ArrowUpRight className="size-4" />
                    ) : (
                      <ArrowDownRight className="size-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800 truncate" title={tx.description}>
                      {tx.description}
                    </p>
                    <span className="text-[10px] text-gray-400 capitalize bg-gray-50 px-1.5 py-0.5 rounded-sm inline-block mt-0.5">
                      {tx.category.toLowerCase().replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className={`font-bold ${
                    tx.type === "RECETTE" ? "text-emerald-600" : "text-rose-600"
                  }`}>
                    {tx.type === "RECETTE" ? "+" : "-"} {formatMoney(tx.amount)}
                  </span>
                  <p className="text-[10px] text-gray-400 mt-0.5">{tx.date}</p>
                </div>
              </div>
            ))}
            {recentTransactions.length === 0 && (
              <div className="text-center py-8 text-gray-400 h-full flex flex-col items-center justify-center">
                <FileSpreadsheet className="size-8 text-gray-300 mb-2 stroke-1" />
                <p>Aucun mouvement comptable enregistré.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
