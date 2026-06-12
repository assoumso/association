/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useAppState } from "../data/StateContext";
import { 
  Plus, 
  Coins, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Search, 
  ArrowRight,
  TrendingUp, 
  ChevronRight,
  Sparkles,
  Zap,
  Clock,
  Layers
} from "lucide-react";

export const Cotisations: React.FC = () => {
  const { 
    campaigns, 
    members, 
    contributions, 
    payContribution, 
    addCampaign,
    currency,
    currentUser
  } = useAppState();

  const canManageContributions = currentUser?.role === "ADMIN" || currentUser?.role === "TRESORIER";

  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(
    campaigns.length > 0 ? campaigns[0].id : ""
  );
  
  const [payAmountMap, setPayAmountMap] = useState<Record<string, string>>({});
  const [filterPaidStatus, setFilterPaidStatus] = useState<string>("TOUS");
  const [memberSearch, setMemberSearch] = useState("");

  // Quick generation states
  const [quickType, setQuickType] = useState<"HEBDOMADAIRE" | "MENSUELLE">("HEBDOMADAIRE");
  const [quickAmount, setQuickAmount] = useState<string>("5000");
  const [quickTitle, setQuickTitle] = useState<string>("");
  const [quickSuccess, setQuickSuccess] = useState(false);

  // Sync selected campaign if ID becomes invalid
  const activeCampaign = campaigns.find((c) => c.id === selectedCampaignId) || campaigns[0];

  const handlePay = (memberId: string) => {
    if (!activeCampaign) return;
    const amountStr = payAmountMap[memberId] || String(activeCampaign.amount);
    const amount = Number(amountStr);
    
    if (isNaN(amount) || amount <= 0) {
      alert("Entrez un montant valide supérieur à 0");
      return;
    }

    payContribution(activeCampaign.id, memberId, amount);
    // Clear custom input for this member after payment
    setPayAmountMap(prev => {
      const copy = { ...prev };
      delete copy[memberId];
      return copy;
    });
  };

  const handleGenerateQuickCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = Number(quickAmount);
    if (!amountVal || amountVal <= 0) {
      alert("Veuillez saisir un montant de cotisation valide.");
      return;
    }

    // Auto-generate attributes based on selected type
    let titleToUse = quickTitle.trim();
    const weekNumber = Math.ceil(new Date().getDate() / 7);
    const months = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
    const currentMonthName = months[new Date().getMonth()];
    const currentYear = new Date().getFullYear();

    if (!titleToUse) {
      if (quickType === "HEBDOMADAIRE") {
        titleToUse = `Caisse Hebdo - Semaine ${weekNumber} (${currentMonthName} ${currentYear})`;
      } else {
        titleToUse = `Fonds d'Entraide mensuel - ${currentMonthName} ${currentYear}`;
      }
    }

    // Set due date: 7 days for weekly, 30 days for monthly
    const dueDateObj = new Date();
    if (quickType === "HEBDOMADAIRE") {
      dueDateObj.setDate(dueDateObj.getDate() + 7);
    } else {
      dueDateObj.setDate(dueDateObj.getDate() + 30);
    }
    const dueDateStr = dueDateObj.toISOString().split("T")[0];

    // Trigger state context method
    addCampaign({
      title: titleToUse,
      amount: amountVal,
      dueDate: dueDateStr,
      type: quickType
    });

    setQuickTitle("");
    setQuickSuccess(true);
    setTimeout(() => {
      setQuickSuccess(false);
    }, 3000);
  };

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat("fr-FR").format(amount) + " " + currency;
  };

  // Computations for active campaign
  const campaignContributions = contributions.filter(
    (co) => co.campaignId === activeCampaign?.id
  );

  const totalExpected = activeCampaign ? activeCampaign.amount * members.length : 0;
  const totalCollected = campaignContributions.reduce((sum, co) => sum + Number(co.amountPaid), 0);
  const progressPercent = totalExpected > 0 ? Math.round((totalCollected / totalExpected) * 100) : 0;

  const countPaid = campaignContributions.filter((c) => c.status === "PAYE").length;
  const countPartial = campaignContributions.filter((c) => c.status === "PARTIEL").length;
  const countUnpaid = members.length - countPaid - countPartial;

  // Periodic stats calculations
  const weeklyCampaigns = campaigns.filter(c => c.type === "HEBDOMADAIRE");
  const monthlyCampaigns = campaigns.filter(c => c.type === "MENSUELLE");
  const annualCampaigns = campaigns.filter(c => c.type === "ANNUELLE");
  const exceptionalCampaigns = campaigns.filter(c => c.type === "EXCEPTIONNELLE");

  const getCollectedForType = (type: string) => {
    const typeCampIds = campaigns.filter(c => c.type === type).map(c => c.id);
    return contributions
      .filter(co => typeCampIds.includes(co.campaignId))
      .reduce((sum, co) => sum + Number(co.amountPaid), 0);
  };

  const getExpectedForType = (type: string) => {
    const typeCampaigns = campaigns.filter(c => c.type === type);
    return typeCampaigns.reduce((sum, c) => sum + (c.amount * members.length), 0);
  };

  const weeklyCollected = getCollectedForType("HEBDOMADAIRE");
  const weeklyExpected = getExpectedForType("HEBDOMADAIRE");
  
  const monthlyCollected = getCollectedForType("MENSUELLE");
  const monthlyExpected = getExpectedForType("MENSUELLE");

  const annualCollected = getCollectedForType("ANNUELLE");
  const annualExpected = getExpectedForType("ANNUELLE");

  const exceptionalCollected = getCollectedForType("EXCEPTIONNELLE");
  const exceptionalExpected = getExpectedForType("EXCEPTIONNELLE");

  // Prepare grid lines (joining members & their payment status for active campaign)
  const matrixData = members.map((member) => {
    const contribution = campaignContributions.find((co) => co.memberId === member.id);
    return {
      member,
      amountPaid: contribution ? contribution.amountPaid : 0,
      status: contribution ? contribution.status : "NON_PAYE",
      datePaid: contribution ? contribution.datePaid : undefined,
    };
  });

  const filteredMatrix = matrixData.filter((row) => {
    const matchesSearch = `${row.member.firstName} ${row.member.lastName}`
      .toLowerCase()
      .includes(memberSearch.toLowerCase());
    
    const matchesStatus = 
      filterPaidStatus === "TOUS" ||
      (filterPaidStatus === "PAYE" && row.status === "PAYE") ||
      (filterPaidStatus === "PARTIEL" && row.status === "PARTIEL") ||
      (filterPaidStatus === "NON_PAYE" && row.status === "NON_PAYE");

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* SECTION BANNER: STATISTIQUES & ENRÔLEMENTS DES PÉRIODICITÉS */}
      <div className="bg-slate-900 overflow-hidden text-white p-6 rounded-2xl shadow-md border border-slate-800 relative">
        <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16"></div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/15 font-bold font-mono text-[9px] uppercase px-2 py-0.5 rounded-md">
                Module Opérationnel
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                Périodicités des Cotisations
              </span>
            </div>
            <h2 className="text-lg font-bold text-white mt-1.5">👥 Gestion Complète des Cotisations Locales</h2>
            <p className="text-slate-300 text-xs mt-1">
              Pilotez les lancements hebdomadaires ou mensuels de la mutuelle, percevez les émargements et visualisez l'état d'adhésion d'exercice.
            </p>
          </div>
        </div>
      </div>

      {/* STATS PAR TYPE DE COTISATION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* HEBDOMADAIRE CARD */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-extrabold uppercase tracking-wide text-indigo-500 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md inline-block">
                Hebdomadaire
              </span>
              <h3 className="text-sm font-bold text-slate-800 mt-2.5">
                {weeklyCampaigns.length} Prélèvement(s)
              </h3>
            </div>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
              <Clock className="size-4" />
            </div>
          </div>
          <div className="mt-4 pt-3.5 border-t border-gray-50 flex justify-between items-baseline text-xs">
            <span className="text-gray-400 font-semibold">Réglé :</span>
            <span className="font-bold text-emerald-600">{formatMoney(weeklyCollected)}</span>
          </div>
          <div className="mt-1 flex justify-between items-baseline text-xs">
            <span className="text-gray-400 font-semibold">Taux :</span>
            <span className="font-bold text-indigo-600">
              {weeklyExpected > 0 ? Math.round((weeklyCollected / weeklyExpected) * 100) : 0}% ({formatMoney(weeklyExpected)} attendu)
            </span>
          </div>
        </div>

        {/* MENSUELLE CARD */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-extrabold uppercase tracking-wide text-sky-500 bg-sky-50 border border-sky-100 px-2 py-0.5 rounded-md inline-block">
                Mensuelle
              </span>
              <h3 className="text-sm font-bold text-slate-800 mt-2.5">
                {monthlyCampaigns.length} Prélèvement(s)
              </h3>
            </div>
            <div className="p-2 bg-sky-50 text-sky-600 rounded-lg shrink-0">
              <Layers className="size-4" />
            </div>
          </div>
          <div className="mt-4 pt-3.5 border-t border-gray-50 flex justify-between items-baseline text-xs">
            <span className="text-gray-400 font-semibold">Réglé :</span>
            <span className="font-bold text-emerald-600">{formatMoney(monthlyCollected)}</span>
          </div>
          <div className="mt-1 flex justify-between items-baseline text-xs">
            <span className="text-gray-400 font-semibold">Taux :</span>
            <span className="font-bold text-indigo-600">
              {monthlyExpected > 0 ? Math.round((monthlyCollected / monthlyExpected) * 100) : 0}% ({formatMoney(monthlyExpected)} attendu)
            </span>
          </div>
        </div>

        {/* ANNUELLE CARD */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-extrabold uppercase tracking-wide text-amber-500 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-md inline-block">
                Annuelle
              </span>
              <h3 className="text-sm font-bold text-slate-800 mt-2.5">
                {annualCampaigns.length} Appel(s) en ligne
              </h3>
            </div>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg shrink-0">
              <Calendar className="size-4" />
            </div>
          </div>
          <div className="mt-4 pt-3.5 border-t border-gray-50 flex justify-between items-baseline text-xs">
            <span className="text-gray-400 font-semibold">Réglé :</span>
            <span className="font-bold text-emerald-600">{formatMoney(annualCollected)}</span>
          </div>
          <div className="mt-1 flex justify-between items-baseline text-xs">
            <span className="text-gray-400 font-semibold">Taux :</span>
            <span className="font-bold text-indigo-600">
              {annualExpected > 0 ? Math.round((annualCollected / annualExpected) * 100) : 0}% ({formatMoney(annualExpected)} attendu)
            </span>
          </div>
        </div>

        {/* EXCEPTIONNELLE CARD */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-extrabold uppercase tracking-wide text-rose-500 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-md inline-block">
                Exceptionnelle
              </span>
              <h3 className="text-sm font-bold text-slate-800 mt-2.5">
                {exceptionalCampaigns.length} Appel(s) en ligne
              </h3>
            </div>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg shrink-0">
              <Coins className="size-4" />
            </div>
          </div>
          <div className="mt-4 pt-3.5 border-t border-gray-50 flex justify-between items-baseline text-xs">
            <span className="text-gray-400 font-semibold">Réglé :</span>
            <span className="font-bold text-emerald-600">{formatMoney(exceptionalCollected)}</span>
          </div>
          <div className="mt-1 flex justify-between items-baseline text-xs">
            <span className="text-gray-400 font-semibold">Taux :</span>
            <span className="font-bold text-indigo-600">
              {exceptionalExpected > 0 ? Math.round((exceptionalCollected / exceptionalExpected) * 100) : 0}% ({formatMoney(exceptionalExpected)} attendu)
            </span>
          </div>
        </div>
      </div>

      {/* QUICK OPERATIONS COMPONENT */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-5 border border-slate-800 shadow-lg space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Zap className="size-4 text-amber-400 shrink-0" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wide">⚡ Opération d'Appel Rapide de Cotisation</h4>
              <p className="text-[10px] text-slate-400">Lancez une nouvelle caisse générale en un clic pour tous vos adhérents.</p>
            </div>
          </div>
          {quickSuccess && (
            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md font-bold font-mono">
              Créé avec succès !
            </span>
          )}
        </div>

        {canManageContributions ? (
          <form onSubmit={handleGenerateQuickCampaign} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* Quick Type Selection */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Périodicité</label>
              <select
                value={quickType}
                onChange={(e) => {
                  const val = e.target.value as any;
                  setQuickType(val);
                  setQuickAmount(val === "HEBDOMADAIRE" ? "5000" : "15000");
                }}
                className="bg-slate-850 bg-slate-800 border border-slate-700 rounded-lg text-xs p-2 text-white font-medium focus:outline-none focus:border-indigo-500"
              >
                <option value="HEBDOMADAIRE">HEBDOMADAIRE (Hebdo)</option>
                <option value="MENSUELLE">MENSUELLE (Mensuel)</option>
              </select>
            </div>

            {/* Quick Amount input */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Montant par adhérent ({currency})</label>
              <input
                type="number"
                required
                placeholder="Montant"
                value={quickAmount}
                onChange={(e) => setQuickAmount(e.target.value)}
                className="bg-slate-850 bg-slate-800 border border-slate-700 rounded-lg text-xs p-2 text-white font-bold text-right focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Quick Title override */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Libellé de l'Appel (Optionnel)</label>
              <input
                type="text"
                placeholder="Généré automatiquement si vide"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                className="bg-slate-855 bg-slate-800 border border-slate-700 rounded-lg text-xs p-2 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Quick Trigger Button */}
            <div className="flex flex-col justify-end">
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs p-2 rounded-lg transition-all flex items-center justify-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer text-center"
              >
                <Plus className="size-3.5" /> Développer l'Appel de fonds
              </button>
            </div>
          </form>
        ) : (
          <div className="text-[11px] font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/20 px-4 py-3 rounded-xl flex items-center gap-2">
            🔑 Accès réservé au Trésorier et à l'Administrateur de l'association. Votre rôle ({currentUser?.role}) ne vous autorise pas à créer de nouvelles collectes.
          </div>
        )}
      </div>

      {/* Top Selector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Campaign Selection Row (Left 1 Col) */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Campagnes de Collecte</h3>
            <p className="text-xs text-gray-400">Sélectionnez une cotisation active pour gérer son état d'avancement.</p>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {campaigns.map((camp) => {
              const capContr = contributions.filter((co) => co.campaignId === camp.id);
              const collected = capContr.reduce((sum, c) => sum + Number(c.amountPaid), 0);
              const expected = camp.amount * members.length;
              const percent = expected > 0 ? Math.min(100, Math.round((collected / expected) * 100)) : 0;

              return (
                <button
                  key={camp.id}
                  onClick={() => setSelectedCampaignId(camp.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                    selectedCampaignId === camp.id
                      ? "bg-slate-900 text-white border-transparent"
                      : "bg-gray-50/55 hover:bg-gray-50 text-gray-800 border-gray-100"
                  }`}
                >
                  <div className="min-w-0">
                    <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm inline-block ${
                      selectedCampaignId === camp.id ? "bg-white/10 text-sky-400" : "bg-sky-50 text-sky-700"
                    }`}>
                      {camp.type}
                    </span>
                    <h4 className="font-semibold text-xs mt-1.5 truncate" title={camp.title}>{camp.title}</h4>
                    <p className={`text-[10px] mt-1 ${selectedCampaignId === camp.id ? "text-gray-400" : "text-gray-500"}`}>
                      Cible: {formatMoney(camp.amount)} / membre
                    </p>
                  </div>
                  
                  <div className="text-right shrink-0">
                    <span className="font-bold text-xs">{percent}%</span>
                    <div className="w-12 bg-gray-200/30 h-1 rounded-full overflow-hidden mt-1">
                      <div className="bg-sky-500 h-1" style={{ width: `${percent}%` }}></div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Campaign Summary Card (Right 2 Cols) */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs lg:col-span-2 flex flex-col justify-between">
          {activeCampaign ? (
            <>
              <div>
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-sky-600 uppercase bg-sky-50 px-2 py-0.5 rounded-md">
                      Campagne Active
                    </span>
                    <h2 className="text-md font-bold text-gray-900 mt-2">{activeCampaign.title}</h2>
                    <div className="flex items-center gap-4 text-xs text-gray-400 mt-1.5 font-medium">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="size-4" /> Échéance: {activeCampaign.dueDate}
                      </span>
                    </div>
                  </div>

                  <div className="text-right bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl">
                    <span className="text-[10px] text-gray-400 font-semibold uppercase">Du individuel</span>
                    <p className="text-lg font-bold text-gray-900 mt-0.5">{formatMoney(activeCampaign.amount)}</p>
                  </div>
                </div>

                {/* Progress Indicators bar */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  {/* Total expected vs collected */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-100">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Total Recouvré</span>
                    <p className="text-md font-bold text-emerald-600 mt-1">{formatMoney(totalCollected)}</p>
                    <span className="text-[10px] text-gray-400 block mt-1">sur attendu {formatMoney(totalExpected)}</span>
                  </div>

                  {/* Counts Paid */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-100">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Membres Réglés</span>
                    <p className="text-md font-bold text-gray-800 mt-1">{countPaid} adh.</p>
                    <span className="text-[10px] text-emerald-600 font-medium block mt-1">{countPartial} partiels en cours</span>
                  </div>

                  {/* Graph circular radial or status percentage */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase">Taux d'Avancement</span>
                      <p className="text-md font-bold text-indigo-600 mt-1">{progressPercent}% collecté</p>
                    </div>
                    {/* Compact Circle Indicator in SVG */}
                    <div className="relative size-12 shrink-0">
                      <svg className="size-full" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="16" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                        <circle cx="18" cy="18" r="16" fill="none" stroke="#6366f1" strokeWidth="3" 
                          strokeDasharray={`${progressPercent}, 100`} strokeLinecap="round" transform="rotate(-90 18 18)" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-50 flex items-center gap-1 text-[11px] text-gray-400">
                <Sparkles className="size-3.5 text-amber-500 animate-pulse shrink-0" />
                <span>Tous les versements s'indexent automatiquement dans le registre de comptabilité générale.</span>
              </div>
            </>
          ) : (
            <div className="text-center py-10 text-gray-400 h-full flex flex-col justify-center items-center">
              <Coins className="size-10 text-gray-300 mb-2 stroke-1" />
              <p>Aucune campagne de cotisation disponible.</p>
            </div>
          )}
        </div>
      </div>

      {/* Grid Payment Matrix section */}
      {activeCampaign && (
        <div className="bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden">
          <div className="p-5 border-b border-gray-50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Grille des Émargements</h3>
              <p className="text-xs text-gray-400">Enregistrez les versements directement ou ajustez les paiements partiels.</p>
            </div>

            <div className="flex gap-2 text-xs">
              <input
                type="text"
                placeholder="Rechercher adhérent..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs"
              />
              <select
                value={filterPaidStatus}
                onChange={(e) => setFilterPaidStatus(e.target.value)}
                className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600"
              >
                <option value="TOUS">Tous États</option>
                <option value="PAYE">Réglés</option>
                <option value="PARTIEL">Partiels</option>
                <option value="NON_PAYE">Non Payés</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-5">Adhérent / Matricule</th>
                  <th className="py-3 px-5">État de Paiement</th>
                  <th className="py-3 px-5">Montant Versé</th>
                  <th className="py-3 px-5">Date du Versement</th>
                  <th className="py-3 px-5 text-right">Enregistrer Versement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredMatrix.map(({ member, amountPaid, status, datePaid }) => (
                  <tr key={member.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-5">
                      <div className="font-semibold text-gray-900">{member.firstName} {member.lastName}</div>
                      <span className="text-[10px] font-mono text-gray-400">{member.matricule}</span>
                    </td>
                    <td className="py-3 px-5">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        status === "PAYE" 
                          ? "bg-emerald-50 text-emerald-700" 
                          : status === "PARTIEL"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-rose-50 text-rose-700"
                      }`}>
                        {status === "PAYE" ? "COMPLET" : status === "PARTIEL" ? "PARTIEL" : "NON PAYÉ"}
                      </span>
                    </td>
                    <td className="py-3 px-5 font-bold text-gray-800">
                      {formatMoney(amountPaid)}
                    </td>
                    <td className="py-3 px-5 font-medium text-gray-400">
                      {datePaid || "—"}
                    </td>
                    <td className="py-3 px-5 text-right">
                      {status === "PAYE" ? (
                        <span className="text-emerald-600 bg-emerald-50 font-semibold px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1">
                          <CheckCircle className="size-3.5" /> Encaissé
                        </span>
                      ) : canManageContributions ? (
                        <div className="flex items-center justify-end gap-2">
                          <input
                            type="number"
                            placeholder={String(activeCampaign.amount - amountPaid)}
                            value={payAmountMap[member.id] || ""}
                            onChange={(e) => setPayAmountMap(prev => ({ ...prev, [member.id]: e.target.value }))}
                            className="w-20 px-2 py-1 bg-gray-50 border border-gray-200 rounded-md text-xs text-right font-semibold"
                            max={activeCampaign.amount - amountPaid}
                          />
                          <button
                            onClick={() => handlePay(member.id)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            Valider
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-400 font-medium italic text-[11px] bg-slate-50 px-2.5 py-1.5 rounded-lg inline-block border border-gray-100">
                          Non soldé
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredMatrix.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-gray-400">
                      Aucun adhérent ne correspond aux filtres.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
