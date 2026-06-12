/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { StateProvider, useAppState } from "./data/StateContext";
import { Dashboard } from "./components/Dashboard";
import { Adherents } from "./components/Adherents";
import { Cotisations } from "./components/Cotisations";
import { Prets } from "./components/Prets";
import { Assemblees } from "./components/Assemblees";
import { Comptabilite } from "./components/Comptabilite";
import { AlertsAndReports } from "./components/AlertsAndReports";
import { Rapports } from "./components/Rapports";
import { Parametres } from "./components/Parametres";
import { 
  Building2, 
  LayoutDashboard, 
  Users, 
  Coins, 
  HandCoins, 
  Vote, 
  BookOpen, 
  BellRing,
  RotateCcw,
  Check,
  X,
  CreditCard,
  Plus,
  Mail,
  User,
  MapPin,
  Calendar,
  AlertOctagon,
  Languages,
  LogOut,
  Sparkles,
  FileText,
  Settings
} from "lucide-react";

function MainAppShell() {
  const [currentTab, setCurrentTab] = useState<string>("dashboard");

  // Modals management trigger states
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);
  const [isAssemblyModalOpen, setIsAssemblyModalOpen] = useState(false);

  // States inside state provider
  const { 
    addMember, 
    addCampaign, 
    addLoan, 
    addAssembly, 
    currency, 
    setCurrency, 
    resetToDefault,
    members,
    settings,
    users,
    currentUser,
    setCurrentUser
  } = useAppState();

  const hasAccess = (tab: string) => {
    if (!currentUser) return true;
    const role = currentUser.role;
    if (role === "ADMIN") return true;
    
    switch(tab) {
      case "dashboard":
        return true;
      case "adherents":
        return role === "PRESIDENT" || role === "SECRETAIRE" || role === "TRESORIER";
      case "cotisations":
        return role === "PRESIDENT" || role === "TRESORIER";
      case "prets":
        return role === "PRESIDENT" || role === "TRESORIER";
      case "assemblees":
        return role === "PRESIDENT" || role === "SECRETAIRE";
      case "accounting":
        return role === "TRESORIER";
      case "alerts":
        return role === "TRESORIER" || role === "SECRETAIRE";
      case "rapports":
        return role === "PRESIDENT" || role === "TRESORIER" || role === "SECRETAIRE";
      case "parametres":
        return false;
      default:
        return false;
    }
  };

  React.useEffect(() => {
    if (currentUser) {
      const authorized = currentUser.role === "ADMIN" || hasAccess(currentTab);
      if (!authorized) {
        setCurrentTab("dashboard");
      }
    }
  }, [currentUser, currentTab]);

  const handleReset = () => {
    if (confirm("Êtes-vous sûr de vouloir réinitialiser l'application ? Tout votre historique sera restauré aux paramètres de test d'usine.")) {
      resetToDefault();
      setCurrentTab("dashboard");
    }
  };

  // Form local values for modal creations
  // Member Form
  const [mFirst, setMFirst] = useState("");
  const [mLast, setMLast] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [mAddress, setMAddress] = useState("");
  const [mCategory, setMCategory] = useState<"ACTIF" | "SYMPATHISANT" | "HONNEUR">("ACTIF");

  const submitMember = (e: React.FormEvent) => {
    e.preventDefault();
    addMember({
      firstName: mFirst,
      lastName: mLast,
      email: mEmail,
      phone: mPhone,
      address: mAddress,
      category: mCategory,
    });
    // reset form
    setMFirst("");
    setMLast("");
    setMEmail("");
    setMPhone("");
    setMAddress("");
    setMCategory("ACTIF");
    setIsMemberModalOpen(false);
  };

  // Campaign Form
  const [cTitle, setCTitle] = useState("");
  const [cAmount, setCAmount] = useState("");
  const [cType, setCType] = useState<"HEBDOMADAIRE" | "MENSUELLE" | "ANNUELLE" | "EXCEPTIONNELLE">("MENSUELLE");
  const [cDueDate, setCDueDate] = useState("");

  const submitCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    addCampaign({
      title: cTitle,
      amount: Number(cAmount),
      dueDate: cDueDate,
      type: cType,
    });
    setCTitle("");
    setCAmount("");
    setCDueDate("");
    setIsCampaignModalOpen(false);
  };

  // Loan Form
  const [lMember, setLMember] = useState("");
  const [lAmount, setLAmount] = useState("");
  const [lRate, setLRate] = useState("2");
  const [lDuration, setLDuration] = useState("6");
  const [lPurpose, setLPurpose] = useState("");

  const submitLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lMember) {
      alert("Veuillez sélectionner un membre demandeur.");
      return;
    }
    addLoan({
      memberId: lMember,
      amount: Number(lAmount),
      rate: Number(lRate),
      durationMonths: Number(lDuration),
      purpose: lPurpose,
    });
    setLMember("");
    setLAmount("");
    setLPurpose("");
    setIsLoanModalOpen(false);
  };

  // Assembly Form
  const [aTitle, setATitle] = useState("");
  const [aType, setAType] = useState<"ORDINAIRE" | "EXTRAORDINAIRE">("ORDINAIRE");
  const [aDate, setADate] = useState("");
  const [aLocation, setALocation] = useState("");
  const [aAgenda, setAAgenda] = useState("");

  const submitAssembly = (e: React.FormEvent) => {
    e.preventDefault();
    addAssembly({
      title: aTitle,
      type: aType,
      date: aDate,
      location: aLocation,
      agenda: aAgenda.split(",").map((s) => s.trim()).filter((s) => s.length > 0),
    });
    setATitle("");
    setADate("");
    setALocation("");
    setAAgenda("");
    setIsAssemblyModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row antialiased font-sans text-gray-800">
      
      {/* 1. Elegant Charcoal Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-350 flex flex-col shrink-0 select-none md:border-r border-slate-800">
        
        {/* Core Logo Title Banner */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/15 flex items-center justify-center overflow-hidden size-10 shrink-0">
              {settings?.logoUrl ? (
                <img src={settings.logoUrl} className="w-full h-full object-cover rounded-lg" alt="Logo" referrerPolicy="no-referrer" />
              ) : (
                <Building2 className="size-5 shrink-0" />
              )}
            </div>
            <div>
              <h1 className="font-bold text-white text-[13px] tracking-wide uppercase leading-none">{settings?.shortName || "AssociaMutual"}</h1>
              <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block mt-1.5 leading-none">{settings?.name || "Mutuelle Étoile"}</span>
            </div>
          </div>
        </div>

        {/* Workspace main page controllers */}
        <nav className="flex-1 px-4 py-5 space-y-1.5 text-xs font-semibold">
          <button
            onClick={() => setCurrentTab("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:text-white cursor-pointer ${
              currentTab === "dashboard" 
                ? "bg-sky-600 text-white font-bold" 
                : "text-slate-400 hover:bg-slate-800/50"
            }`}
          >
            <LayoutDashboard className="size-4 shrink-0" />
            Tableau de Bord
          </button>

          {hasAccess("adherents") && (
            <button
              onClick={() => setCurrentTab("adherents")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:text-white cursor-pointer ${
                currentTab === "adherents" 
                  ? "bg-sky-600 text-white font-bold" 
                  : "text-slate-400 hover:bg-slate-800/50"
              }`}
            >
              <Users className="size-4 shrink-0" />
              Registre Adhérents
            </button>
          )}

          {hasAccess("cotisations") && (
            <button
              onClick={() => setCurrentTab("cotisations")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:text-white cursor-pointer ${
                currentTab === "cotisations" 
                  ? "bg-sky-600 text-white font-bold" 
                  : "text-slate-400 hover:bg-slate-800/50"
              }`}
            >
              <Coins className="size-4 shrink-0" />
              Appels de Cotisations
            </button>
          )}

          {hasAccess("prets") && (
            <button
              onClick={() => setCurrentTab("prets")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:text-white cursor-pointer ${
                currentTab === "prets" 
                  ? "bg-sky-600 text-white font-bold" 
                  : "text-slate-400 hover:bg-slate-800/50"
              }`}
            >
              <HandCoins className="size-4 shrink-0" />
              Prêts & Solidarité
            </button>
          )}

          {hasAccess("assemblees") && (
            <button
              onClick={() => setCurrentTab("assemblees")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:text-white cursor-pointer ${
                currentTab === "assemblees" 
                  ? "bg-sky-600 text-white font-bold" 
                  : "text-slate-400 hover:bg-slate-800/50"
              }`}
            >
              <Vote className="size-4 shrink-0" />
              Délibérations / AG
            </button>
          )}

          {hasAccess("accounting") && (
            <button
              onClick={() => setCurrentTab("accounting")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:text-white cursor-pointer ${
                currentTab === "accounting" 
                  ? "bg-sky-600 text-white font-bold" 
                  : "text-slate-400 hover:bg-slate-800/50"
              }`}
            >
              <BookOpen className="size-4 shrink-0" />
              Comptabilité Générale
            </button>
          )}

          {hasAccess("alerts") && (
            <button
              onClick={() => setCurrentTab("alerts")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:text-white cursor-pointer ${
                currentTab === "alerts" 
                  ? "bg-sky-600 text-white font-bold" 
                  : "text-slate-400 hover:bg-slate-800/50"
              }`}
            >
              <BellRing className="size-4 shrink-0" />
              Avis & Alertes Retards
            </button>
          )}

          {hasAccess("rapports") && (
            <button
              onClick={() => setCurrentTab("rapports")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:text-white cursor-pointer ${
                currentTab === "rapports" 
                  ? "bg-sky-605 text-white bg-sky-600 text-white font-bold" 
                  : "text-slate-400 hover:bg-slate-800/50"
              }`}
            >
              <FileText className="size-4 shrink-0 text-emerald-400" />
              Rapports & Bilans AG
            </button>
          )}

          {hasAccess("parametres") && (
            <button
              onClick={() => setCurrentTab("parametres")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:text-white cursor-pointer ${
                currentTab === "parametres" 
                  ? "bg-slate-800 text-white font-bold" 
                  : "text-slate-400 hover:bg-slate-800/50"
              }`}
            >
              <Settings className="size-4 shrink-0 text-amber-400" />
              Configuration & Profil
            </button>
          )}
        </nav>

        {/* Meta Controllers and Currency Options footer */}
        <div className="p-4 border-t border-slate-800 space-y-3.5 text-xs">
          {/* Currency toggle */}
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="font-semibold uppercase flex items-center gap-1">
              <Languages className="size-3.5" /> Devise
            </span>
            <div className="flex bg-slate-800 p-0.5 rounded-md font-bold text-slate-400 select-none">
              {["FCFA"].map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={`px-1.5 py-1 text-[10px] rounded-md transition-all cursor-pointer ${
                    currency === c ? "bg-sky-600 text-white" : "hover:text-white"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleReset}
            className="w-full flex items-center justify-center gap-1.5 p-2 bg-slate-800 hover:bg-red-950/40 text-rose-400 border border-slate-700 hover:border-red-900 rounded-xl transition-all font-semibold font-mono text-[10px] uppercase cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            Réinit. Données
          </button>

          {/* User badge */}
          {currentUser && (
            <div className="flex flex-col gap-1 pt-2 border-t border-slate-800/55 text-[10px] text-slate-300">
              <div className="flex items-center gap-1.5">
                <div className={`size-1.5 rounded-full ${currentUser.role === "ADMIN" ? "bg-rose-500" : currentUser.role === "PRESIDENT" ? "bg-purple-500" : "bg-emerald-500"} animate-pulse`}></div>
                <span className="font-semibold text-slate-205 text-white">{currentUser.fullName}</span>
              </div>
              <div className="flex justify-between items-center text-[9px] text-slate-400 mt-0.5">
                <span>Rôle: <strong className="text-sky-400">{currentUser.role}</strong></span>
                {currentUser.role === "MEMBRE" && currentUser.associatedMemberId && (
                  <span className="text-indigo-400 font-mono">ID: {currentUser.associatedMemberId.slice(0, 5)}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* 2. Main Content Outer Container Frame */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Dynamic header navbar bar (Desktop vs mobile split) */}
        <header className="bg-white px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center sm:sticky sm:top-0 z-40 select-none">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide leading-tight">
              {currentTab === "dashboard" && "Tableau de Bord Décisionnel"}
              {currentTab === "adherents" && "Gestion des Membres & Adhérents"}
              {currentTab === "cotisations" && "Gestion des Campagnes de Cotisation"}
              {currentTab === "prets" && "Caisse Complémentaire de Prêts d'Entraide"}
              {currentTab === "assemblees" && "Délibérations et Procès-Verbaux de Séances"}
              {currentTab === "accounting" && "Grand Livre de Comptabilité Analytique"}
              {currentTab === "alerts" && "Centre Correctif des Relances et Alerte Paiement"}
              {currentTab === "rapports" && "Créateur d'États Financiers et Procès-Verbaux de l'Association"}
              {currentTab === "parametres" && "Paramètres de la Mutuelle & Gabarits d'Alertes"}
            </h2>
            <span className="text-[10px] text-gray-400 font-semibold capitalize mt-1.5 inline-block bg-slate-50 px-2 py-0.5 rounded-sm">
              Saison Administrative 2026
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {currentUser && (
              <div className="text-right select-none hidden md:block">
                <span className="text-[11px] font-extrabold text-slate-800 block leading-tight">{currentUser.fullName}</span>
                <span className="text-[9px] font-bold text-indigo-650 bg-indigo-50 border border-indigo-100 px-1.5 py-0.2 rounded-md mt-0.5 inline-block">Session: {currentUser.role}</span>
              </div>
            )}
            
            <div className="flex items-center gap-1 bg-indigo-50/70 border border-indigo-100 p-1 rounded-xl text-xs">
              <span className="text-[10px] font-bold text-indigo-600 px-1.5 uppercase select-none">Simuler :</span>
              <select
                className="bg-white border border-gray-150 rounded-lg p-1 text-[10px] font-bold text-indigo-700 outline-hidden focus:outline-hidden cursor-pointer"
                value={currentUser?.id || ""}
                onChange={(e) => {
                  const selectedId = e.target.value;
                  const found = users.find(u => u.id === selectedId);
                  if (found) setCurrentUser(found);
                }}
              >
                {users.map(usr => (
                  <option key={usr.id} value={usr.id}>
                    {usr.username} ({usr.role})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </header>

        {/* Multi-Tab Render Segment */}
        <div className="p-6 flex-1 overflow-y-auto">
          {currentTab === "dashboard" && (
            <Dashboard 
              onNavigate={setCurrentTab}
              openAddMemberModal={() => setIsMemberModalOpen(true)}
              openAddLoanModal={() => setIsLoanModalOpen(true)}
              openAddCampaignModal={() => setIsCampaignModalOpen(true)}
              openAddAssemblyModal={() => setIsAssemblyModalOpen(true)}
            />
          )}
          {currentTab === "adherents" && <Adherents />}
          {currentTab === "cotisations" && <Cotisations />}
          {currentTab === "prets" && <Prets />}
          {currentTab === "assemblees" && <Assemblees />}
          {currentTab === "accounting" && <Comptabilite />}
          {currentTab === "alerts" && <AlertsAndReports />}
          {currentTab === "rapports" && <Rapports />}
          {currentTab === "parametres" && <Parametres />}
        </div>
      </main>

      {/* ================= MODALS OVERLAYS SHEETS ================= */}

      {/* 1. Nouveau Membre Form Modal */}
      {isMemberModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 leading-normal select-none">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden border border-gray-100 shadow-xl animate-fade-in p-5 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <h3 className="font-bold text-slate-900 text-xs uppercase">Enregistrer un Adhérent</h3>
              <button onClick={() => setIsMemberModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={submitMember} className="space-y-3 px-1 text-xs text-gray-700">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Prénom</label>
                  <input
                    type="text"
                    required
                    placeholder="Jean"
                    value={mFirst}
                    onChange={(e) => setMFirst(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Nom de famille</label>
                  <input
                    type="text"
                    required
                    placeholder="Dupont"
                    value={mLast}
                    onChange={(e) => setMLast(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold">Adresse Email</label>
                <input
                  type="email"
                  required
                  placeholder="j.dupont@email.com"
                  value={mEmail}
                  onChange={(e) => setMEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold">N° Téléphone</label>
                <input
                  type="text"
                  required
                  placeholder="+33 6 12 34 56 78"
                  value={mPhone}
                  onChange={(e) => setMPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold">Adresse Physique</label>
                <input
                  type="text"
                  required
                  placeholder="15 Rue de Rennes, Paris"
                  value={mAddress}
                  onChange={(e) => setMAddress(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold">Catégorie Administrative</label>
                <select
                  value={mCategory}
                  onChange={(e) => setMCategory(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs text-slate-700"
                >
                  <option value="ACTIF">Membre Actif</option>
                  <option value="SYMPATHISANT">Membre Sympathisant</option>
                  <option value="HONNEUR">Membre d'Honneur</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-sky-600 hover:bg-sky-700 text-white p-3 rounded-xl font-bold transition-all mt-4 cursor-pointer"
              >
                Inscrire au registre
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Créer une Campagne de Cotisation Modal */}
      {isCampaignModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 leading-normal select-none">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden border border-gray-100 shadow-xl animate-fade-in p-5 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <h3 className="font-bold text-slate-900 text-xs uppercase">Rapprocher un Appel de Cotisation</h3>
              <button onClick={() => setIsCampaignModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={submitCampaign} className="space-y-3 px-1 text-xs text-gray-700">
              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold">Raison ou Objet du versement (Titre)</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Cotisation de Solidarité Mensuel Décembre"
                  value={cTitle}
                  onChange={(e) => setCTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Montant par membre ({currency})</label>
                  <input
                    type="number"
                    required
                    placeholder="150"
                    value={cAmount}
                    onChange={(e) => setCAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-xs text-right font-semibold"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Type de cotisation</label>
                  <select
                    value={cType}
                    onChange={(e) => setCType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-xs text-gray-700"
                  >
                    <option value="HEBDOMADAIRE">HEBDOMADAIRE</option>
                    <option value="MENSUELLE">MENSUELLE</option>
                    <option value="ANNUELLE">ANNUELLE</option>
                    <option value="EXCEPTIONNELLE">EXCEPTIONNELLE</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold">Date Limite de Versement</label>
                <input
                  type="date"
                  required
                  value={cDueDate}
                  onChange={(e) => setCDueDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-700 text-white p-3 rounded-xl font-bold transition-all mt-4 cursor-pointer"
              >
                Initialiser la collecte générale
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. Faire une Demande de Prêt d'entraide Modal */}
      {isLoanModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 leading-normal select-none">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden border border-gray-100 shadow-xl animate-fade-in p-5 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <h3 className="font-bold text-slate-900 text-xs uppercase">Emettre un Prêt d'Entraide</h3>
              <button onClick={() => setIsLoanModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={submitLoan} className="space-y-3 px-1 text-xs text-gray-700">
              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold">Sélectionner un Adhérent demandeur</label>
                <select
                  required
                  value={lMember}
                  onChange={(e) => setLMember(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs text-gray-700 mt-1"
                >
                  <option value="">-- Choisissez un membre --</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.firstName} {m.lastName} ({m.matricule})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold">Montant Principal du Financement ({currency})</label>
                <input
                  type="number"
                  required
                  placeholder="2000"
                  value={lAmount}
                  onChange={(e) => setLAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs text-right font-bold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Taux d'intérêt annuel (%)</label>
                  <input
                    type="number"
                    required
                    value={lRate}
                    onChange={(e) => setLRate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs text-right"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Durée de Remboursement (Mois)</label>
                  <select
                    value={lDuration}
                    onChange={(e) => setLDuration(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs text-gray-700"
                  >
                    <option value="3">3 Mois</option>
                    <option value="4">4 Mois</option>
                    <option value="6">6 Mois</option>
                    <option value="12">12 Mois</option>
                    <option value="24">24 Mois</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold">Motif, Objet de l'octroi</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Financement bétail, fonds de roulement etc."
                  value={lPurpose}
                  onChange={(e) => setLPurpose(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-xl font-bold transition-all mt-4 cursor-pointer"
              >
                Déposer la demande au conseil
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. Planifier une Assemblée Générale (AG) Modal */}
      {isAssemblyModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 leading-normal select-none">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden border border-gray-100 shadow-xl animate-fade-in p-5 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <h3 className="font-bold text-slate-900 text-xs uppercase">Programmer une Séance d'AG</h3>
              <button onClick={() => setIsAssemblyModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={submitAssembly} className="space-y-3 px-1 text-xs text-gray-700">
              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold">Titre ou Motif de la Session</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Assemblée de Répartition des Dividendes Mensuelles"
                  value={aTitle}
                  onChange={(e) => setATitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Type de Séance</label>
                  <select
                    value={aType}
                    onChange={(e) => setAType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-xs text-gray-700"
                  >
                    <option value="ORDINAIRE">ORDINAIRE</option>
                    <option value="EXTRAORDINAIRE">EXTRAORDINAIRE</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Date Prévue</label>
                  <input
                    type="date"
                    required
                    value={aDate}
                    onChange={(e) => setADate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold">Lieu physique ou de Visioconférence</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Salle municipale de Dakar ou Visioconférence Zoom..."
                  value={aLocation}
                  onChange={(e) => setALocation(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold">Ordre du Jour (séparés par des virgules)</label>
                <textarea
                  rows={3}
                  placeholder="Définition du bureau, Augmentation des parts, Remplacement du secrétaire..."
                  value={aAgenda}
                  onChange={(e) => setAAgenda(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-sky-600 hover:bg-sky-700 text-white p-3 rounded-xl font-bold transition-all mt-4 cursor-pointer"
              >
                Inscrire la réunion au calendrier
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <StateProvider>
      <MainAppShell />
    </StateProvider>
  );
}
