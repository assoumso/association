/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useAppState } from "../data/StateContext";
import { Member, Assembly, Transaction } from "../types";
import { CreateDocuments } from "./CreateDocuments";
import { 
  FileText, 
  Printer, 
  Download, 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  Users, 
  Award, 
  Coins, 
  Activity, 
  FileSpreadsheet, 
  BookOpen, 
  PenTool, 
  Clock, 
  Check, 
  Percent, 
  FileSignature,
  Building2,
  Calendar,
  Info,
  CreditCard
} from "lucide-react";

export const Rapports: React.FC = () => {
  const { 
    members, 
    campaigns, 
    contributions, 
    loans, 
    assemblies, 
    transactions, 
    currency,
    settings,
    updateAssembly
  } = useAppState();

  const [activeReportTab, setActiveReportTab] = useState<"FINANCIER" | "MEMBRES" | "PV" | "DOCUMENTS">("FINANCIER");
  
  // States for PV editing
  const [selectedAssemblyId, setSelectedAssemblyId] = useState<string>(assemblies.length > 0 ? assemblies[0].id : "");
  const [pvNotes, setPvNotes] = useState<string>("");
  const [pvAttendees, setPvAttendees] = useState<string[]>([]);
  const [pvSaved, setPvSaved] = useState(false);

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat("fr-FR").format(amount) + " " + currency;
  };

  // 1. Calculations for Bilan Financier
  const totalRecettes = transactions
    .filter((t) => t.type === "RECETTE")
    .reduce((s, t) => s + Number(t.amount), 0);

  const totalDepenses = transactions
    .filter((t) => t.type === "DEPENSE")
    .reduce((s, t) => s + Number(t.amount), 0);

  const netBalance = totalRecettes - totalDepenses;

  // Breakdown by categories for recipes vs outflows
  const totalCotisations = transactions
    .filter((t) => t.category === "COTISATION")
    .reduce((s, t) => s + Number(t.amount), 0);

  const totalLoanRepayments = transactions
    .filter((t) => t.category === "REMBOURSEMENT_PRET")
    .reduce((s, t) => s + Number(t.amount), 0);

  const totalDisbursals = transactions
    .filter((t) => t.category === "DEBOURSEMENT_PRET")
    .reduce((s, t) => s + Number(t.amount), 0);

  const otherTransactionsSum = transactions
    .filter((t) => !["COTISATION", "REMBOURSEMENT_PRET", "DEBOURSEMENT_PRET"].includes(t.category))
    .reduce((acc, current) => {
      const parsedAmt = Number(current.amount);
      if (current.type === "RECETTE") {
        acc.recettes += parsedAmt;
      } else {
        acc.depenses += parsedAmt;
      }
      return acc;
    }, { recettes: 0, depenses: 0 });

  // 2. Calculations for Bilan des Adhérents
  const membersReportList = [...members]
    .sort((a, b) => {
      const idA = parseInt(a.id.replace("mem_", ""), 10) || 0;
      const idB = parseInt(b.id.replace("mem_", ""), 10) || 0;
      return idB - idA;
    })
    .map((m) => {
      // contributions paid
      const mContributions = contributions.filter((c) => c.memberId === m.id);
      const totalPaidContr = mContributions.reduce((s, c) => s + Number(c.amountPaid), 0);
      
      // total campaigns amount expected
      const totalExpectedContr = campaigns.reduce((s, cam) => s + cam.amount, 0);

      // loans state
      const mLoans = loans.filter((l) => l.memberId === m.id);
      const loanPrincipalDue = mLoans.reduce((s, l) => s + l.amount, 0);
      const loanRepaid = mLoans.flatMap(l => l.repayments).reduce((s, r) => s + r.amountPaid, 0);
      const loanOutstanding = mLoans.filter(l=>l.status === "EN_COURS")
        .flatMap(l=>l.repayments)
        .filter(r=>r.status !== "PAYE")
        .reduce((s, r)=> s + (r.amountDue - r.amountPaid), 0);

      return {
        member: m,
        totalPaidContr,
        totalExpectedContr,
        contrOutstanding: Math.max(0, totalExpectedContr - totalPaidContr),
        loanPrincipalDue,
        loanRepaid,
        loanOutstanding,
        joinYear: new Date(m.joinDate).getFullYear()
      };
    });

  // Export any list as CSV helper
  const exportTransactionsToCSV = () => {
    let headers = "ID,Date,Description,Type,Categorie,Montant\n";
    let rows = transactions.map((t) => {
      const escDesc = t.description.replace(/"/g, '""');
      return `"${t.id}","${t.date}","${escDesc}","${t.type}","${t.category}",${t.amount}`;
    }).join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `rapport_grand_livre_${new Date().getFullYear()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportMembersReportToCSV = () => {
    let headers = "Matricule,Nom,Prenom,Categorie,CotisationsPayees,CotisationsRestantes,PretsOutstanding\n";
    let rows = membersReportList.map((item) => {
      return `"${item.member.matricule}","${item.member.lastName}","${item.member.firstName}","${item.member.category}",${item.totalPaidContr},${item.contrOutstanding},${item.loanOutstanding}`;
    }).join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `rapport_situation_adherents_${new Date().getFullYear()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Assembly Selected PV Management helper
  const currentAss = assemblies.find((a) => a.id === selectedAssemblyId);

  React.useEffect(() => {
    if (currentAss) {
      setPvNotes(currentAss.minutes || "");
      setPvAttendees(currentAss.attendees || []);
    }
  }, [selectedAssemblyId, assemblies]);

  const handleSavePVNotes = () => {
    if (!currentAss) return;
    const updated: Assembly = {
      ...currentAss,
      minutes: pvNotes,
      attendees: pvAttendees
    };
    updateAssembly(updated);
    setPvSaved(true);
    setTimeout(() => setPvSaved(false), 2000);
  };

  const handleToggleAttendee = (mId: string) => {
    if (pvAttendees.includes(mId)) {
      setPvAttendees(pvAttendees.filter(id => id !== mId));
    } else {
      setPvAttendees([...pvAttendees, mId]);
    }
  };

  // Printer view for chosen layout style
  const printReportElement = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Tab select banner */}
      <div className="flex bg-white rounded-2xl border border-gray-100 p-1 shadow-xs select-none">
        <button
          onClick={() => setActiveReportTab("FINANCIER")}
          className={`flex-1 py-3 text-center rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeReportTab === "FINANCIER" ? "bg-slate-900 text-white shadow-xs" : "text-gray-500 hover:bg-slate-50"
          }`}
        >
          <Activity className="size-4 shrink-0" />
          Rapport Financier
        </button>
        <button
          onClick={() => setActiveReportTab("MEMBRES")}
          className={`flex-1 py-3 text-center rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeReportTab === "MEMBRES" ? "bg-slate-900 text-white shadow-xs" : "text-gray-500 hover:bg-slate-50"
          }`}
        >
          <Users className="size-4 shrink-0" />
          Situation Individuelle
        </button>
        <button
          onClick={() => setActiveReportTab("PV")}
          className={`flex-1 py-3 text-center rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeReportTab === "PV" ? "bg-slate-900 text-white shadow-xs" : "text-gray-500 hover:bg-slate-50 text-amber-600 font-semibold"
          }`}
        >
          <BookOpen className="size-4 shrink-0 text-amber-500" />
          Procès-Verbaux (PV)
        </button>
        <button
          onClick={() => setActiveReportTab("DOCUMENTS")}
          className={`flex-1 py-3 text-center rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeReportTab === "DOCUMENTS" ? "bg-slate-900 text-white shadow-xs" : "text-gray-500 hover:bg-slate-50 text-indigo-600 font-semibold"
          }`}
        >
          <CreditCard className="size-4 shrink-0 text-indigo-500" />
          Cartes & Documents
        </button>
      </div>

      {activeReportTab !== "PV" && activeReportTab !== "DOCUMENTS" && (
        <div className="flex justify-end gap-2.5 select-none print:hidden">
          <button
            onClick={activeReportTab === "FINANCIER" ? exportTransactionsToCSV : exportMembersReportToCSV}
            className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold px-3 py-1.8 rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <FileSpreadsheet className="size-3.8 text-emerald-600" /> Exporter (.CSV)
          </button>
          
          <button
            onClick={printReportElement}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-1.8 rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <Printer className="size-3.8" /> Imprimer le Rapport
          </button>
        </div>
      )}

      {/* RENDER SHEETS */}

      {/* 1. FINANCIAL SYNTHESIS REPORT SHEET */}
      {activeReportTab === "FINANCIER" && (
        <div className="space-y-6 animate-fade-in print:p-8 print:bg-white print:text-black">
          
          {/* Header on print layout */}
          <div className="hidden print:block border-b border-gray-200 pb-5 mb-5 leading-normal">
            <h1 className="text-xl font-bold uppercase tracking-wide text-slate-900">{settings?.name}</h1>
            <p className="text-xs text-gray-400 mt-1">Agrément : {settings?.registrationNumber} | Bureau administratif de Paris</p>
            <h2 className="text-sm font-bold text-gray-700 mt-2 uppercase">Bilan financier analytique - Édité le {new Date().toLocaleDateString("fr-FR")}</h2>
          </div>

          {/* Stat panels */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 select-none print:grid-cols-3">
            <div className="bg-white rounded-2xl border border-gray-50 p-5 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Cumul des Encaissements (+ Receipts)</span>
                <p className="text-lg font-bold text-emerald-600 mt-1.5">{formatMoney(totalRecettes)}</p>
                <p className="text-[10px] text-gray-400 mt-1 font-mono">Cotisations + Remboursements prêts</p>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-700 rounded-2xl">
                <TrendingUp className="size-5" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-50 p-5 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Cumul des Ordonnancements (- Outflows)</span>
                <p className="text-lg font-bold text-rose-600 mt-1.5">{formatMoney(totalDepenses)}</p>
                <p className="text-[10px] text-gray-400 mt-1 font-mono">Déboursement crédits + Opérations</p>
              </div>
              <div className="p-3 bg-rose-50 text-rose-700 rounded-2xl">
                <TrendingDown className="size-5" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-50 p-5 shadow-xs flex items-center justify-between border-l-2 border-l-indigo-500">
              <div>
                <span className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider">Solde Actuel de Trésorerie (Net Pool)</span>
                <p className="text-lg font-bold text-slate-900 mt-1.5">{formatMoney(netBalance)}</p>
                <p className={`text-[10px] font-bold mt-1 uppercase ${netBalance >= 0 ? "text-emerald-600" : "text-rose-500"}`}>
                  {netBalance >= 0 ? "EXCÉDENT DE CAISSE CONFORME" : "ALERTE EN-COURS DÉFICIT DE CAISSE"}
                </p>
              </div>
              <div className="p-3 bg-indigo-50 text-indigo-700 rounded-2xl">
                <PiggyBank className="size-5" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left table column (2 cols wide) */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 lg:col-span-2 space-y-4">
              <div>
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1">
                  <BookOpen className="size-4 text-slate-500 shrink-0" />
                  Transactions budgétaires comptabilisées ({transactions.length})
                </h3>
                <p className="text-[10px] text-gray-400 mt-1">Journal financier consolidé de tous les flux reçus et dépensés.</p>
              </div>

              <div className="overflow-x-auto text-[11px] border border-gray-50 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold p-2.5">
                      <th className="p-2.5">N° Écriture</th>
                      <th className="p-2.5">Date</th>
                      <th className="p-2.5">Libellé / Description</th>
                      <th className="p-2.5">Affectation</th>
                      <th className="p-2.5 text-right font-medium">Flux</th>
                      <th className="p-2.5 text-right">Montant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {transactions.map((tx, index) => (
                      <tr key={tx.id} className="hover:bg-slate-50/25">
                        <td className="p-2.5 font-mono text-gray-450">{tx.id}</td>
                        <td className="p-2.5 font-semibold text-gray-500">{tx.date}</td>
                        <td className="p-2.5 max-w-[180px] text-gray-800 font-medium truncate">{tx.description}</td>
                        <td className="p-2.5">
                          <span className="bg-gray-100 text-gray-600 text-[9px] font-bold px-2 py-0.5 rounded-sm">
                            {tx.category}
                          </span>
                        </td>
                        <td className="p-2.5 text-right font-bold">
                          <span className={tx.type === "RECETTE" ? "text-emerald-600" : "text-rose-600"}>
                            {tx.type === "RECETTE" ? "ENTRÉE" : "SORTIE"}
                          </span>
                        </td>
                        <td className="p-2.5 text-right font-bold text-slate-900">{formatMoney(tx.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right category breakdown panel (1 col wide) */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-5">
              <div>
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Répartition Analytique par Catégories
                </h3>
                <p className="text-[10px] text-gray-400 mt-1">Vue consolidée du rôle budgétaire de chaque affectation de fonds.</p>
              </div>

              <div className="space-y-4 text-xs">
                
                {/* Cotisations widget */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/40 space-y-1.5">
                  <div className="flex justify-between items-center text-[11px] font-bold text-gray-700">
                    <span className="flex items-center gap-1.5"><Coins className="size-3.5 text-amber-500" /> COTISATIONS</span>
                    <span>{formatMoney(totalCotisations)}</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1 rounded-sm overflow-hidden">
                    <div 
                      className="bg-amber-400 h-1 rounded-sm" 
                      style={{ width: `${totalRecettes > 0 ? (totalCotisations / totalRecettes) * 100 : 0}%` }}
                    />
                  </div>
                  <p className="text-[9px] text-gray-400">Représente {totalRecettes > 0 ? Math.round((totalCotisations / totalRecettes) * 100) : 0}% des recettes de la caisse.</p>
                </div>

                {/* Remboursements prêts widget */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/40 space-y-1.5">
                  <div className="flex justify-between items-center text-[11px] font-bold text-gray-700">
                    <span className="flex items-center gap-1.5"><Check className="size-3.5 text-emerald-500" /> REMB. PRÊTS</span>
                    <span>{formatMoney(totalLoanRepayments)}</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1 rounded-sm overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-1 rounded-sm" 
                      style={{ width: `${totalRecettes > 0 ? (totalLoanRepayments / totalRecettes) * 100 : 0}%` }}
                    />
                  </div>
                  <p className="text-[9px] text-gray-400">Représente {totalRecettes > 0 ? Math.round((totalLoanRepayments / totalRecettes) * 100) : 0}% des rentrées d'entraide.</p>
                </div>

                {/* Déboursements prêts widget */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/40 space-y-1.5">
                  <div className="flex justify-between items-center text-[11px] font-bold text-gray-700">
                    <span className="flex items-center gap-1.5"><TrendingDown className="size-3.5 text-rose-500" /> DISPENSE DE PRÊTS</span>
                    <span>{formatMoney(totalDisbursals)}</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1 rounded-sm overflow-hidden">
                    <div 
                      className="bg-rose-500 h-1 rounded-sm" 
                      style={{ width: `${totalDepenses > 0 ? (totalDisbursals / totalDepenses) * 100 : 0}%` }}
                    />
                  </div>
                  <p className="text-[9px] text-gray-400">Filtre {totalDepenses > 0 ? Math.round((totalDisbursals / totalDepenses) * 100) : 0}% de l'intégralité des dépenses sorties.</p>
                </div>

                {/* Other entries widget */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/40 space-y-2">
                  <h4 className="text-[10px] text-gray-400 uppercase font-bold">Dotations d'Opérations Diverses</h4>
                  <div className="flex justify-between text-[10px] text-gray-500">
                    <span>Dons, Évènements + Autres Recettes:</span>
                    <span className="font-semibold text-gray-700">{formatMoney(otherTransactionsSum.recettes)}</span>
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-500">
                    <span>Frais administratifs, logistique dépensés:</span>
                    <span className="font-semibold text-gray-700">{formatMoney(otherTransactionsSum.depenses)}</span>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Sceau de signature en bas de page pour impression officielle */}
          <div className="hidden print:flex justify-between items-end pt-12 text-xs text-gray-900 border-t border-gray-200 mt-20 select-none">
            <div>
              <p className="font-bold">Pour certification conforme :</p>
              <p className="text-[10px] text-gray-400 mt-1">{settings?.presidentName || "Mamadou NDIAYE"}</p>
              <p className="text-[10px] text-gray-450 italic">Président du Comité de Vigilance</p>
            </div>
            <div className="text-right">
              <p className="font-bold">Arrêté de caisse Général :</p>
              <p className="text-[11px] font-bold underline mt-1">{formatMoney(netBalance)}</p>
              <p className="text-[10px] text-gray-400">{settings?.treasurerName || "Sophie KOVALEVSKY"}, Trésorier</p>
            </div>
          </div>

        </div>
      )}


      {/* 2. MEMBERS STATEMENT COMBINED SHEET */}
      {activeReportTab === "MEMBRES" && (
        <div className="space-y-6 animate-fade-in print:p-8 print:bg-white print:text-black">
          
          <div className="hidden print:block border-b border-gray-200 pb-5 mb-5 leading-normal">
            <h1 className="text-xl font-bold uppercase tracking-wide text-slate-900">{settings?.name}</h1>
            <h2 className="text-xs text-gray-400 mt-1">Registre de situation financière par adhérent</h2>
            <p className="text-[10px] text-gray-400">Édité sous référence administrative saison 2026</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
            <div>
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest flex items-center gap-1">
                <Users className="size-4.2 text-indigo-500 shrink-0" />
                Tableau récapitulatif des balances individuelles ({members.length} membres)
              </h3>
              <p className="text-[10px] text-gray-400 mt-1">Vue panoramique des cotisations de solidarité réunies et de l’outstanding de crédit d'entraide de chaque membre.</p>
            </div>

            <div className="overflow-x-auto text-[11px] border border-gray-50 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold p-2.5">
                    <th className="p-2.5">Matricule</th>
                    <th className="p-2.5">Adhérent</th>
                    <th className="p-2.5">Catégorie</th>
                    <th className="p-2.5 text-right">Cotations Payées</th>
                    <th className="p-2.5 text-right">Arriérés Dues</th>
                    <th className="p-2.5 text-right">Prêt Encours (Dû)</th>
                    <th className="p-2.5 text-right">Taux Restitution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {membersReportList.map((mItem, index) => {
                    const totalDuesExpected = mItem.totalExpectedContr;
                    const paidPercentage = totalDuesExpected > 0 
                      ? Math.round((mItem.totalPaidContr / totalDuesExpected) * 100) 
                      : 100;
                    
                    return (
                      <tr key={index} className="hover:bg-slate-50/20">
                        <td className="p-2.5 font-mono font-bold text-gray-500">{mItem.member.matricule}</td>
                        <td className="p-2.5 font-bold text-gray-900">{mItem.member.firstName} {mItem.member.lastName}</td>
                        <td className="p-2.5">
                          <span className={`px-2 py-0.5 rounded-sm font-semibold text-[9px] ${
                            mItem.member.category === "ACTIF" ? "bg-sky-50 text-sky-700" : "bg-purple-50 text-purple-700"
                          }`}>
                            {mItem.member.category}
                          </span>
                        </td>
                        <td className="p-2.5 text-right font-bold text-emerald-600">{formatMoney(mItem.totalPaidContr)}</td>
                        <td className="p-2.5 text-right font-bold text-rose-500">
                          {mItem.contrOutstanding > 0 ? formatMoney(mItem.contrOutstanding) : "À jour"}
                        </td>
                        <td className="p-2.5 text-right font-bold text-indigo-700">
                          {mItem.loanOutstanding > 0 ? formatMoney(mItem.loanOutstanding) : "Sain / Aucun"}
                        </td>
                        <td className="p-2.5 text-right">
                          <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold font-mono ${
                            paidPercentage === 100 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-600"
                          }`}>
                            {paidPercentage}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-50 border border-slate-100 p-4.5 rounded-xl text-xs text-gray-500 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="font-bold text-slate-700 block text-[11px] uppercase">Règle de suspension</span>
                <p className="text-[10.5px] text-gray-400 mt-1">Conformément au règlement, les adhérents accusant un taux de versement inférieur à 50% sur l'année administrative sont informés d'un risque de déchéance de vote en séance d'AG.</p>
              </div>
              <div className="flex flex-col justify-center items-end border-l border-slate-200 pl-4">
                <p className="text-[10px] text-gray-400 font-bold uppercase">Consolidation Fonds de Solidarité :</p>
                <span className="text-md font-extrabold text-slate-800 mt-1">
                  {formatMoney(membersReportList.reduce((s, m) => s + m.totalPaidContr, 0))} Réunis
                </span>
              </div>
            </div>

          </div>

          <div className="hidden print:flex justify-between items-end pt-12 text-xs text-gray-900 border-t border-gray-200 mt-20 select-none col-span-2">
            <div>
              <p className="font-bold">Signatures du comité de trésorerie :</p>
              <div className="h-10"></div>
              <p className="text-[10px] text-gray-450 italic">Secrétaire de séance et réviseur</p>
            </div>
            <div className="text-right">
              <p className="font-bold">Pour validation certifiée, {settings?.shortName}</p>
              <div className="h-10"></div>
              <p className="text-[10px] text-gray-450 italic">Le Trésorier Administratif</p>
            </div>
          </div>

        </div>
      )}


      {/* 3. MINUTES OF ASSEMBLY EDITING & PRINTING SHEET */}
      {activeReportTab === "PV" && (
        <div className="space-y-6 animate-fade-in print:bg-white print:text-black">
          
          {/* Printable visual frame if we are printing, hidden on screen */}
          <div className="hidden print:block leading-relaxed font-serif p-10 space-y-6 max-w-3xl mx-auto shadow-sm">
            
            {/* Stamp Official header */}
            <div className="flex justify-between items-start border-b-2 border-slate-900 pb-6 mb-6">
              <div>
                <h1 className="text-lg font-bold uppercase text-slate-900 tracking-wide">{settings?.name}</h1>
                <p className="text-xs text-gray-450 mt-1 flex items-center gap-1">
                  <Building2 className="size-3.5 shrink-0" /> Agrément : {settings?.registrationNumber}
                </p>
                <p className="text-[11px] text-gray-400">Siège: {settings?.address}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] bg-slate-900 text-white font-mono font-bold px-2.5 py-1 tracking-wider uppercase">
                  Procès-Verbal Officiel
                </span>
                <p className="text-[10px] text-gray-400 mt-2">Dépôt administratif : bureau 12-B</p>
                <p className="text-[10px] text-gray-400 font-mono">Date: {currentAss ? currentAss.date : ""}</p>
              </div>
            </div>

            {currentAss ? (
              <div className="space-y-5 break-inside-avoid">
                <center className="space-y-1 select-none">
                  <h2 className="text-md font-extrabold uppercase tracking-wide text-slate-800">
                    SÉANCE DE DÉLIBÉRATION : {currentAss.title}
                  </h2>
                  <span className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-sm font-bold">
                    Type de séance : {currentAss.type}
                  </span>
                </center>

                <div className="grid grid-cols-2 gap-4 text-xs mt-3 bg-slate-50 p-4 rounded-xl border border-slate-100/50">
                  <div>
                    <p className="font-bold uppercase text-[9.5px] text-gray-400 flex items-center gap-1">
                      <Calendar className="size-3 text-gray-500" /> Date & Lieu :
                    </p>
                    <p className="font-semibold text-gray-750 mt-1">{currentAss.date} — {currentAss.location}</p>
                  </div>
                  <div>
                    <p className="font-bold uppercase text-[9.5px] text-gray-400">Membres présences certifiés :</p>
                    <p className="font-semibold text-gray-750 mt-1">{pvAttendees.length} / {members.length} Élus émargés</p>
                  </div>
                </div>

                {/* Agenda list */}
                <div className="space-y-2 mt-4 text-[11px]">
                  <p className="font-bold text-slate-800 uppercase text-[10px] tracking-wider border-b border-gray-150 pb-1 flex items-center gap-1">
                    <Check className="size-3 text-indigo-500" /> ORDRE DU JOUR :
                  </p>
                  <ol className="list-decimal pl-5 space-y-1 text-gray-600 font-medium">
                    {currentAss.agenda.map((ag, index) => <li key={index}>{ag}</li>)}
                  </ol>
                </div>

                {/* Resolutions table */}
                <div className="space-y-2.5 mt-5">
                  <p className="font-bold text-slate-800 uppercase text-[10px] tracking-wider border-b border-gray-150 pb-1 flex items-center gap-1 mb-2">
                    <Award className="size-3.5 text-amber-500" /> Résolutions délibérées et vote :
                  </p>
                  <div className="overflow-x-auto text-[10.5px] border border-gray-100 rounded-lg">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50 border-b border-gray-100 font-bold text-gray-500 p-2">
                          <th className="p-2">Intitulé de la Résolution</th>
                          <th className="p-2 text-center">Pour</th>
                          <th className="p-2 text-center">Contre</th>
                          <th className="p-2 text-center">Abstention</th>
                          <th className="p-2 text-right">Résultat souverain</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 font-medium">
                        {currentAss.resolutions.map((res) => (
                          <tr key={res.id}>
                            <td className="p-2 text-gray-800">
                              <p className="font-bold">{res.title}</p>
                              <span className="text-[9.5px] text-gray-450">{res.description}</span>
                            </td>
                            <td className="p-2 text-center font-mono">{res.votesFor}</td>
                            <td className="p-2 text-center font-mono">{res.votesAgainst}</td>
                            <td className="p-2 text-center font-mono">{res.votesAbstain}</td>
                            <td className="p-2 text-right">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                res.result === "ADOPTEE" ? "bg-emerald-50 text-emerald-700 font-semibold" : "bg-rose-50 text-rose-700"
                              }`}>
                                {res.result}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {currentAss.resolutions.length === 0 && (
                          <tr><td colSpan={5} className="py-2.5 text-center text-gray-400 italic">Aucune résolution de vote saisie.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Editor Notes / Narrative compiled */}
                <div className="space-y-2 mt-5">
                  <p className="font-bold text-slate-800 uppercase text-[10px] tracking-wider border-b border-gray-150 pb-1 flex items-center gap-1">
                    <PenTool className="size-3.5 text-slate-600" /> NOTES, COMPTE-RENDU & DISCUSSION DES DÉBATS :
                  </p>
                  <div className="p-4 bg-white border border-gray-150 rounded-xl leading-relaxed whitespace-pre-wrap text-[11px] text-gray-700 font-medium min-h-[140px] italic">
                    {pvNotes || "Aucune note rédigée. Utilisez l'éditeur à gauche de l'écran pour composer les conclusions des débats."}
                  </div>
                </div>

                {/* Stamp block signatures for paper validity */}
                <div className="flex justify-between items-end pt-12 text-xs text-gray-900 border-t border-gray-200 mt-16 select-none">
                  <div>
                    <p className="font-bold">Pour le Bureau Administratif :</p>
                    <p className="text-[10px] text-gray-400 mt-1">Sceau & signature</p>
                    <div className="h-10 mt-2"></div>
                    <p className="text-[9.5px] text-gray-450 italic">Secrétaire de séance : {settings?.treasurerName || "Sophie"}</p>
                  </div>
                  <div>
                    <h3 className="h-12 w-28 border border-dashed border-gray-300 rounded-lg flex items-center justify-center text-[9px] text-gray-400 uppercase tracking-widest italic select-none">
                      TAMBUG / CACHET
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">Président de séance :</p>
                    <div className="h-10 mt-2"></div>
                    <p className="text-[9.5px] text-gray-440 underline">{settings?.presidentName || "Mamadou NDIAYE"}</p>
                  </div>
                </div>

              </div>
            ) : null}

          </div>

          {/* Interactive Screen Editor View, hidden on Print */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:hidden">
            
            {/* Left editor configuration fields */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4 lg:col-span-1 select-none">
              <div className="border-b border-gray-50 pb-2">
                <h3 className="text-xs font-bold text-gray-900 uppercase">Paramètres d'Édition du PV</h3>
                <p className="text-[10px] text-gray-400 mt-1">Configurez l’assemblée cible et cochez les présents pour l'émargement.</p>
              </div>

              <div className="space-y-4 text-xs">
                
                {/* Assembly Selector */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Assemblée Générale Consolidée</label>
                  <select
                    className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-xl text-xs text-gray-800 font-semibold"
                    value={selectedAssemblyId}
                    onChange={(e) => setSelectedAssemblyId(e.target.value)}
                  >
                    <option value="">-- Sélectionnez une séance d'AG --</option>
                    {assemblies.map((a) => (
                      <option key={a.id} value={a.id}>{a.title} ({a.date})</option>
                    ))}
                  </select>
                </div>

                {/* Attendees Checklist */}
                {currentAss ? (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center bg-indigo-50/40 p-2.5 rounded-lg border border-indigo-100/50">
                      <span className="text-[10px] text-indigo-700 font-bold uppercase">Émargement Présences ({pvAttendees.length})</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (pvAttendees.length === members.length) setPvAttendees([]);
                          else setPvAttendees(members.map(m=>m.id));
                        }}
                        className="text-indigo-600 font-bold text-[9px] uppercase"
                      >
                        {pvAttendees.length === members.length ? "Tout décocher" : "Tous présents"}
                      </button>
                    </div>

                    <div className="max-h-[180px] overflow-y-auto border border-gray-50 rounded-xl divide-y divide-gray-50 p-1">
                      {members.map((m) => {
                        const isChecked = pvAttendees.includes(m.id);
                        return (
                          <label key={m.id} className="flex items-center gap-2.5 p-2 hover:bg-slate-55/15 cursor-pointer text-[11px] font-medium text-gray-700">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleAttendee(m.id)}
                              className="accent-indigo-600 size-3.5"
                            />
                            <span>{m.firstName} {m.lastName}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

              </div>
            </div>

            {/* Right WYSIWYG composes PV content */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 lg:col-span-2 space-y-4">
              
              {currentAss ? (
                <>
                  <div className="flex justify-between items-center border-b border-gray-50 pb-3 select-none">
                    <div>
                      <h4 className="font-bold text-xs text-gray-900">Conclusions & Compte-Rendus narratifs</h4>
                      <p className="text-[10px] text-gray-400 mt-1">Tapez ou éditez le texte des discussions dans la zone d'écriture ci-dessous.</p>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={handleSavePVNotes}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3.5 py-1.5 rounded-xl text-[10.5px] cursor-pointer flex items-center gap-1 transition-colors"
                      >
                        <FileSignature className="size-3.5" /> Enregistrer le PV
                      </button>

                      <button
                        onClick={printReportElement}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-3 py-1.5 rounded-xl text-[10.5px] cursor-pointer flex items-center gap-1 transition-colors"
                      >
                        <Printer className="size-3.5" /> imprimer (PV)
                      </button>
                    </div>
                  </div>

                  {pvSaved && (
                    <p className="text-emerald-600 text-[10px] font-bold animate-pulse flex items-center gap-1 select-none">
                      <Check className="size-3.5" /> Registre du Procès-Verbal sauvegardé avec succès !
                    </p>
                  )}

                  <div className="space-y-4">
                    {/* Notes text area */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 uppercase font-bold select-none">Procès verbal de séance rédacteur</label>
                      <textarea
                        rows={12}
                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-[11.5px] text-slate-800 font-medium font-serif leading-relaxed focus:bg-white focus:outline-hidden"
                        placeholder="Incorporez ici le verbatim des déclarations, les réserves formulées de l'audience, les nominations du bureau et d'autres amendements débattus au cours de la séance."
                        value={pvNotes}
                        onChange={(e) => setPvNotes(e.target.value)}
                      />
                    </div>

                    <div className="bg-amber-50/50 p-4 border border-amber-100 rounded-xl text-xs text-amber-800 space-y-1 select-none font-medium">
                      <span className="font-bold flex items-center gap-1"><Info className="size-4 text-amber-500 shrink-0" /> Comment exporter en format PDF ?</span>
                      <p className="text-[11px] text-gray-450 leading-relaxed">
                        En cliquant sur le bouton "Imprimer / Publier (PV)" à l'écran, le système formatera automatiquement une quittance de compte-rendu textuel officiel évitant les éléments superflus de l'écran, permettant de l'enregistrer directement en PDF via "Enregistrer en PDF" de votre explorateur.
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-20 text-center text-gray-400 flex flex-col justify-center items-center gap-2">
                  <Calendar className="size-11 text-gray-300 stroke-1" />
                  <h3 className="text-xs font-bold text-gray-700">Aucune Séance d'AG Définie</h3>
                  <p className="text-[11px] text-gray-400 max-w-[210px] mx-auto mt-0.5 leading-normal">
                    Assurez-vous de programmer des séances d'Assemblée Générale via l'agenda pour pouvoir d'abord rédiger puis imprimer les délibérations de PV.
                  </p>
                </div>
              )}

            </div>

          </div>

        </div>
      )}

      {activeReportTab === "DOCUMENTS" && (
        <div className="animate-fade-in">
          <CreateDocuments />
        </div>
      )}

    </div>
  );
};
