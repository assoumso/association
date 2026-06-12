/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { useAppState } from "../data/StateContext";
import { Member, Loan, MemberContribution, ContributionCampaign } from "../types";
import { 
  CreditCard, 
  FileText, 
  Coins, 
  HandCoins, 
  Printer, 
  Download, 
  BookOpen, 
  Check, 
  RotateCw, 
  User, 
  Hash, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  ShieldCheck, 
  Info, 
  Upload, 
  Trash2,
  Lock,
  Stamp
} from "lucide-react";

export const CreateDocuments: React.FC = () => {
  const { 
    members, 
    loans, 
    contributions, 
    campaigns, 
    currency, 
    settings 
  } = useAppState();

  const [selectedMemberId, setSelectedMemberId] = useState<string>(
    members.length > 0 ? members[0].id : ""
  );

  const selectedMember = members.find((m) => m.id === selectedMemberId);

  // States for document settings
  const [docType, setDocType] = useState<"CARD" | "FICHE" | "RECEIPT" | "LOAN_CONTRACT">("CARD");
  
  // Card-specific settings
  const [cardTheme, setCardTheme] = useState<"dark-slate" | "ocean" | "emerald" | "burgundy" | "royal-gold">("dark-slate");
  const [isCardBack, setIsCardBack] = useState<boolean>(false);
  const [memberPhotos, setMemberPhotos] = useState<Record<string, string>>({}); // base64 photos for card preview
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Receipt-specific settings
  const [selectedContributionId, setSelectedContributionId] = useState<string>("");
  const [receiptNumber, setReceiptNumber] = useState<string>(() => "REC-" + Math.floor(100000 + Math.random() * 900000));

  // Loan-contract-specific settings
  const [selectedLoanId, setSelectedLoanId] = useState<string>("");
  const [contractNumber, setContractNumber] = useState<string>(() => "CONTR-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000));

  // General signatory setting
  const [signatoryName, setSignatoryName] = useState<string>(settings?.presidentName || "Président du Bureau");
  const [includeStamp, setIncludeStamp] = useState<boolean>(true);

  // Get active items for selected member
  const memberContributions = selectedMember 
    ? contributions.filter((c) => c.memberId === selectedMember.id) 
    : [];
  
  const memberLoans = selectedMember 
    ? loans.filter((l) => l.memberId === selectedMember.id && (l.status === "EN_COURS" || l.status === "SOLDE" || l.status === "APPROUVE")) 
    : [];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedMemberId) {
      if (file.size > 800 * 1024) {
        alert("La photo est trop volumineuse. Veuillez en choisir une de moins de 800 Ko.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setMemberPhotos(prev => ({
            ...prev,
            [selectedMemberId]: reader.result as string
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    if (selectedMemberId) {
      setMemberPhotos(prev => {
        const copy = { ...prev };
        delete copy[selectedMemberId];
        return copy;
      });
    }
  };

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat("fr-FR").format(amount) + " " + currency;
  };

  const handlePrint = () => {
    window.print();
  };

  // Card theme visual specs
  const getThemeStyles = () => {
    switch (cardTheme) {
      case "dark-slate":
        return {
          bg: "bg-slate-900 text-white",
          accent: "text-sky-400",
          border: "border-slate-800",
          badge: "bg-sky-500/10 text-sky-400 border border-sky-400/20",
          gradient: "from-slate-900 to-slate-800",
          flag: "bg-sky-500"
        };
      case "ocean":
        return {
          bg: "bg-indigo-950 text-white",
          accent: "text-indigo-300",
          border: "border-indigo-900",
          badge: "bg-indigo-400/10 text-indigo-300 border border-indigo-400/20",
          gradient: "from-indigo-950 to-blue-900",
          flag: "bg-indigo-500"
        };
      case "emerald":
        return {
          bg: "bg-emerald-950 text-white",
          accent: "text-emerald-400",
          border: "border-emerald-900",
          badge: "bg-emerald-400/10 text-emerald-300 border border-emerald-400/20",
          gradient: "from-emerald-950 to-emerald-900",
          flag: "bg-emerald-500"
        };
      case "burgundy":
        return {
          bg: "bg-rose-950 text-white",
          accent: "text-rose-400",
          border: "border-rose-900",
          badge: "bg-rose-400/10 text-rose-300 border border-rose-300/20",
          gradient: "from-rose-950 to-rose-900",
          flag: "bg-rose-500"
        };
      case "royal-gold":
        return {
          bg: "bg-stone-900 text-stone-105",
          accent: "text-amber-400",
          border: "border-stone-850",
          badge: "bg-amber-400/15 text-amber-400 border border-amber-400/30",
          gradient: "from-stone-900 to-stone-950",
          flag: "bg-amber-500",
          textColor: "text-stone-100"
        };
    }
  };

  const activeTheme = getThemeStyles();

  // Selected contribution & campaign models
  const currentContrib = memberContributions.find(c => c.id === selectedContributionId) || memberContributions[0];
  const currentCampaign = currentContrib 
    ? campaigns.find(cam => cam.id === currentContrib.campaignId) 
    : null;

  // Selected loan & calculation models
  const currentLoan = memberLoans.find(l => l.id === selectedLoanId) || memberLoans[0];
  
  // Calculate amortization for selected loan
  const getLoanAmortization = (loan: Loan) => {
    if (!loan) return [];
    const monthlyPrincipal = loan.amount / loan.durationMonths;
    const monthlyInterest = (loan.amount * (loan.rate / 100)); // solidary flat interest monthly rate
    const totalMonthly = monthlyPrincipal + monthlyInterest;

    const list = [];
    let remainingPrincipal = loan.amount;
    for (let i = 1; i <= loan.durationMonths; i++) {
      remainingPrincipal -= monthlyPrincipal;
      list.push({
        month: i,
        principal: monthlyPrincipal,
        interest: monthlyInterest,
        total: totalMonthly,
        remaining: Math.max(0, remainingPrincipal)
      });
    }
    return list;
  };

  const amortizationTable = currentLoan ? getLoanAmortization(currentLoan) : [];

  return (
    <div className="space-y-6">
      
      {/* 1. Controller Bar - Select Member and Document Type */}
      <div id="doc-control-panel" className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs select-none print:hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Member Search Selector */}
          <div className="space-y-1">
            <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider flex items-center gap-1.5">
              <User className="size-3.5 text-indigo-500" /> Cible d'Adhérent
            </label>
            <select
              value={selectedMemberId}
              onChange={(e) => {
                setSelectedMemberId(e.target.value);
                // Auto-reset secondary inputs
                setSelectedContributionId("");
                setSelectedLoanId("");
              }}
              className="w-full bg-slate-50 border border-gray-200 p-2.5 rounded-xl text-xs font-semibold text-gray-800 focus:outline-hidden"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.firstName} {m.lastName} ({m.matricule})
                </option>
              ))}
            </select>
          </div>

          {/* Document Type Selector */}
          <div className="space-y-1">
            <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider flex items-center gap-1.5">
              <FileText className="size-3.5 text-sky-500" /> Type de Document à Générer
            </label>
            <div className="grid grid-cols-4 gap-1 p-0.5 bg-slate-105 bg-slate-100 border border-slate-200/60 rounded-xl">
              <button
                type="button"
                onClick={() => setDocType("CARD")}
                className={`py-2 rounded-lg text-[10px] font-bold text-center cursor-pointer transition-all ${
                  docType === "CARD" ? "bg-slate-900 text-white shadow-xs" : "text-gray-500 hover:bg-slate-200/30"
                }`}
              >
                Carte Membre
              </button>
              <button
                type="button"
                onClick={() => setDocType("FICHE")}
                className={`py-2 rounded-lg text-[10px] font-bold text-center cursor-pointer transition-all ${
                  docType === "FICHE" ? "bg-slate-900 text-white shadow-xs" : "text-gray-500 hover:bg-slate-200/30"
                }`}
              >
                Fiche Adh.
              </button>
              <button
                type="button"
                onClick={() => setDocType("RECEIPT")}
                className={`py-2 rounded-lg text-[10px] font-bold text-center cursor-pointer transition-all ${
                  docType === "RECEIPT" ? "bg-slate-900 text-white shadow-xs" : "text-gray-500 hover:bg-slate-200/30"
                }`}
              >
                Reçu Cot.
              </button>
              <button
                type="button"
                onClick={() => setDocType("LOAN_CONTRACT")}
                className={`py-2 rounded-lg text-[10px] font-bold text-center cursor-pointer transition-all ${
                  docType === "LOAN_CONTRACT" ? "bg-slate-900 text-white shadow-xs" : "text-gray-500 hover:bg-slate-200/30"
                }`}
              >
                Contrat Prêt
              </button>
            </div>
          </div>

          {/* General Actions */}
          <div className="flex items-end justify-end gap-2.5">
            <button
              onClick={handlePrint}
              disabled={!selectedMember}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-100 disabled:text-gray-400 text-white font-bold p-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
            >
              <Printer className="size-4" />
              Imprimer / Enregistrer PDF Officiel
            </button>
          </div>

        </div>
      </div>

      {selectedMember ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* 2. Left side - Specific Configuration Form panel for the Chosen document */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-5 shadow-xs select-none h-fit print:hidden">
            <div>
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide">Options de Personnalisation</h3>
              <p className="text-[10px] text-gray-400 mt-1">Ajustez les éléments esthétiques et certifications du document.</p>
            </div>

            {/* Document Specific options */}
            {docType === "CARD" && (
              <div className="space-y-4 text-xs">
                {/* Background color skin selector */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-400 uppercase font-bold block">Palette de Couleurs (Thème)</label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[
                      { key: "dark-slate", name: "Slate", bg: "bg-slate-900 border-slate-700" },
                      { key: "ocean", name: "Océan", bg: "bg-indigo-900 border-indigo-800" },
                      { key: "emerald", name: "Garnet", bg: "bg-emerald-950 border-emerald-850" },
                      { key: "burgundy", name: "Bord.", bg: "bg-rose-950 border-rose-900" },
                      { key: "royal-gold", name: "Or", bg: "bg-stone-900 border-stone-800" }
                    ].map((th) => (
                      <button
                        key={th.key}
                        onClick={() => setCardTheme(th.key as any)}
                        className={`p-2 rounded-lg border-2 text-[10px] font-bold text-white text-center cursor-pointer transition-all ${th.bg} ${
                          cardTheme === th.key ? "ring-2 ring-indigo-505 ring-offset-2 ring-indigo-500 scale-103" : "opacity-80"
                        }`}
                      >
                        {th.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Flip control */}
                <div className="space-y-2">
                  <label className="text-[10px] text-gray-400 uppercase font-bold block">Vue Active</label>
                  <button
                    onClick={() => setIsCardBack(!isCardBack)}
                    className="w-full bg-slate-50 hover:bg-slate-100 text-slate-800 border border-gray-200 font-bold p-2 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCw className="size-4 text-indigo-600" />
                    Afficher le {isCardBack ? "Recto (Front)" : "Verso (Back)"} de la carte
                  </button>
                </div>

                {/* Upload custom avatar photo */}
                <div className="space-y-2.5 pt-3 border-t border-gray-100">
                  <label className="text-[10px] text-gray-400 uppercase font-bold block">Photo d'Identité de l'Adhérent</label>
                  <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-dashed border-gray-200">
                    <div className="size-12 rounded-lg bg-gray-200 border border-gray-300 flex items-center justify-center overflow-hidden shrink-0">
                      {memberPhotos[selectedMember.id] ? (
                        <img 
                          src={memberPhotos[selectedMember.id]} 
                          className="w-full h-full object-cover" 
                          alt="Identité" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <User className="size-6 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 font-bold px-2.5 py-1 rounded-lg text-[9px] flex items-center gap-1 cursor-pointer"
                      >
                        <Upload className="size-3 text-indigo-600" /> Charger photo...
                      </button>
                      <input
                        type="file"
                        ref={photoInputRef}
                        onChange={handlePhotoUpload}
                        accept="image/*"
                        className="hidden"
                      />
                      {memberPhotos[selectedMember.id] && (
                        <button
                          type="button"
                          onClick={removePhoto}
                          className="text-rose-600 hover:text-rose-700 font-bold text-[9px] flex items-center gap-0.5 cursor-pointer"
                        >
                          <Trash2 className="size-3" /> Supprimer
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {docType === "FICHE" && (
              <div className="space-y-4 text-xs">
                <div className="p-3 bg-indigo-50 border border-indigo-100 text-indigo-900 rounded-xl space-y-1.5">
                  <span className="font-bold flex items-center gap-1"><Info className="size-3.5" /> Fiche d'Adhésion Standard</span>
                  <p className="text-[10px] text-indigo-700 leading-normal">
                    Ce document A4 rassemble toutes les informations contractuelles, administratives et comptables éligibles de l'adhérent qui attesteront de son adhésion dans les registres physiques de votre caisse.
                  </p>
                </div>
              </div>
            )}

            {docType === "RECEIPT" && (
              <div className="space-y-4 text-xs">
                {/* Select specific Paid Contribution */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Sélectionner un Appel ou Versement</label>
                  {memberContributions.length > 0 ? (
                    <select
                      value={selectedContributionId}
                      onChange={(e) => setSelectedContributionId(e.target.value)}
                      className="w-full bg-slate-50 border border-gray-200 p-2.5 rounded-xl text-xs font-semibold text-gray-800"
                    >
                      <option value="">-- Sélectionnez un Appel --</option>
                      {memberContributions.map((c) => {
                        const camp = campaigns.find(cam => cam.id === c.campaignId);
                        return (
                          <option key={c.id} value={c.id}>
                            {camp?.title || "Appel"} - Paid: {formatMoney(c.amountPaid)} ({c.status})
                          </option>
                        );
                      })}
                    </select>
                  ) : (
                    <p className="text-[10px] text-amber-600 font-semibold bg-amber-50 p-2 rounded-lg border border-amber-100">
                      ⚠️ Cet adhérent ne possède aucun historique de versement disponible pour les reçus.
                    </p>
                  )}
                </div>

                {/* Receipt Number overrides */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Référence du Reçu</label>
                  <input
                    type="text"
                    value={receiptNumber}
                    onChange={(e) => setReceiptNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 p-2.5 rounded-xl font-mono text-xs focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>
            )}

            {docType === "LOAN_CONTRACT" && (
              <div className="space-y-4 text-xs">
                {/* Select specific approved loan */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Sélectionner le Crédit Consenti</label>
                  {memberLoans.length > 0 ? (
                    <select
                      value={selectedLoanId}
                      onChange={(e) => setSelectedLoanId(e.target.value)}
                      className="w-full bg-slate-50 border border-gray-200 p-2.5 rounded-xl text-xs font-semibold text-gray-800"
                    >
                      <option value="">-- Sélectionnez un emprunt actif --</option>
                      {memberLoans.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.purpose} - {formatMoney(l.amount)} ({l.status})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-[10px] text-amber-600 font-semibold bg-amber-50 p-2.5 rounded-lg border border-amber-100">
                      🔒 Cet adhérent n'a pas d'emprunt approuvé ou en cours validé dans le registre financier.
                    </p>
                  )}
                </div>

                {/* Ref Contract override */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Code Contrat d'Engagement</label>
                  <input
                    type="text"
                    value={contractNumber}
                    onChange={(e) => setContractNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 p-2.5 rounded-xl font-mono text-xs focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>
            )}

            {/* General signatory properties */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <span className="text-[10.5px] uppercase font-bold text-gray-400 block tracking-widest">Signatures du Bureau</span>
              
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-bold">Nom du Signataire Mandaté</label>
                <input
                  type="text"
                  value={signatoryName}
                  onChange={(e) => setSignatoryName(e.target.value)}
                  placeholder="Mamadou NDIAYE"
                  className="w-full bg-slate-50 border border-gray-200 p-2.5 rounded-xl text-xs font-semibold focus:bg-white"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
                <input
                  type="checkbox"
                  checked={includeStamp}
                  onChange={(e) => setIncludeStamp(e.target.checked)}
                  className="accent-indigo-600 size-4"
                />
                <span className="flex items-center gap-1"><Stamp className="size-3.5 text-indigo-500" /> Apposer le Sceau & Cachet numérique</span>
              </label>
            </div>
          </div>

          {/* 3. Right side - Interactive preview & Printed canvas block (2 cols wide on screen, full printable sheet when printing) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Screen Helper Panel */}
            <div className="p-4 bg-indigo-50 border border-indigo-100 text-indigo-900 rounded-2xl flex items-center gap-3 shrink-0 select-none print:hidden shadow-2xs">
              <ShieldCheck className="size-6 text-indigo-600 shrink-0" />
              <div className="text-xs font-medium">
                <strong className="text-indigo-950">Mode de Prévisualisation Haute-Fidélité :</strong>
                <p className="text-indigo-700 mt-0.5 leading-relaxed text-[11px]">Le visualisateur ci-dessous affiche l'épreuve conforme. Cliquer sur le bouton d'impression permet d'extraire exclusivement le document d'archive en format papier ou PDF.</p>
              </div>
            </div>

            {/* DOCUMENT CANVAS CONTAINER FRAME */}
            <div id="printable-document-stage" className="bg-white border select-none border-gray-100 rounded-3xl p-8 flex justify-center items-center overflow-x-auto min-h-[500px] shadow-sm relative">
              
              {/* ========================================================= */}
              {/* DOCUMENT A: CARTE DE MEMBRE / BADGE - DOUBLE SIDE OPTIONS */}
              {/* ========================================================= */}
              {docType === "CARD" && (
                <div className="py-8 print:py-0 w-full flex justify-center">
                  {!isCardBack ? (
                    /* RECTO / FRONT OF CARD */
                    <div className={`w-[400px] h-[250px] rounded-3xl p-5 ${activeTheme?.bg} relative shadow-xl overflow-hidden border ${activeTheme?.border} flex flex-col justify-between`}>
                      
                      {/* Decorative patterns */}
                      <div className="absolute right-0 top-0 opacity-10 pointer-events-none select-none">
                        <svg width="220" height="220" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="90" cy="10" r="80" stroke="white" strokeWidth="6" />
                          <circle cx="90" cy="10" r="55" stroke="white" strokeWidth="4" />
                        </svg>
                      </div>

                      {/* Flag stripe */}
                      <div className={`absolute top-0 left-0 w-full h-2.5 ${activeTheme?.flag}`} />

                      {/* Card Header information */}
                      <div className="flex justify-between items-start pt-1.5">
                        <div className="flex items-center gap-2">
                          {settings?.logoUrl ? (
                            <img src={settings.logoUrl} className="size-9 object-cover rounded-lg border border-white/20 shadow-xs" alt="Logo" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="size-9 bg-white/10 rounded-lg flex items-center justify-center border border-white/20">
                              <span className="font-extrabold text-sm tracking-tighter text-white">M</span>
                            </div>
                          )}
                          <div className="leading-tight">
                            <h4 className="font-black text-[12px] uppercase tracking-wider">{settings?.name || "MUTUELLE SOLIDARITE"}</h4>
                            <p className="text-[9px] text-white/60 font-medium">CARTE D'ADHÉRENT OFFICIELLE</p>
                          </div>
                        </div>

                        <span className={`px-2 py-0.5 text-[8px] font-bold rounded-lg uppercase tracking-wider self-start ${activeTheme?.badge}`}>
                          {selectedMember.category}
                        </span>
                      </div>

                      {/* Card Body information (Avatar + Details) */}
                      <div className="flex gap-4 items-center flex-1 my-3 pr-2">
                        {/* Member Photo slot */}
                        <div className="size-20 rounded-2xl bg-white/10 border-2 border-white/25 flex items-center justify-center overflow-hidden shrink-0 shadow-inner relative">
                          {memberPhotos[selectedMember.id] ? (
                            <img src={memberPhotos[selectedMember.id]} className="w-full h-full object-cover" alt="Identité" referrerPolicy="no-referrer" />
                          ) : (
                            <User className="size-11 text-white/40 strike-1" />
                          )}
                        </div>

                        {/* Text fields */}
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div>
                            <span className="text-[8px] text-white/50 block font-bold uppercase tracking-wider leading-none">Nom Complet</span>
                            <h3 className="font-black text-sm truncate uppercase tracking-widest">{selectedMember.firstName} {selectedMember.lastName}</h3>
                          </div>

                          <div className="grid grid-cols-2 gap-1 leading-none text-left">
                            <div>
                              <span className="text-[7.5px] text-white/50 block font-bold uppercase tracking-wider">N° MATRICULE</span>
                              <span className="font-mono text-[10px] font-bold tracking-tight">{selectedMember.matricule}</span>
                            </div>
                            <div>
                              <span className="text-[7.5px] text-white/50 block font-bold uppercase tracking-wider">INTÉGRATION</span>
                              <span className="font-mono text-[10.5px] font-bold tracking-tight">{selectedMember.joinDate}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="flex justify-between items-end border-t border-white/10 pt-2 leading-none text-left select-none">
                        <div>
                          <span className="text-[7px] text-white/40 block font-semibold">TÉLÉPHONE</span>
                          <span className="text-[9px] font-bold text-white/80">{selectedMember.phone}</span>
                        </div>

                        {/* Mini Barcode render */}
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <div className="flex gap-0.4 h-4 items-end bg-white/95 px-1.5 py-0.5 rounded-xs select-none">
                            {[1, 3, 1, 2, 1, 4, 1, 2, 1, 3, 1, 1].map((w, idx) => (
                              <div key={idx} className="bg-slate-900 h-full" style={{ width: `${w}px` }} />
                            ))}
                          </div>
                          <span className="text-[7px] font-mono text-white/40">{selectedMember.id.substring(0, 8).toUpperCase()}</span>
                        </div>
                      </div>

                    </div>
                  ) : (
                    /* RECTO / BACK OF CARD */
                    <div className={`w-[400px] h-[250px] rounded-3xl p-5 ${activeTheme?.bg} relative shadow-xl overflow-hidden border ${activeTheme?.border} flex flex-col justify-between`}>
                      
                      {/* Flag stripe back */}
                      <div className={`absolute top-0 left-0 w-full h-2.5 ${activeTheme?.flag}`} />

                      <div className="space-y-2.5 text-left pt-2">
                        <h4 className="text-[9.5px] font-bold uppercase tracking-wider border-b border-white/10 pb-1 flex items-center gap-1.5">
                          <ShieldCheck className="size-3.5 text-sky-400" /> CONDITIONS D'UTILISATION DE LA CARTE
                        </h4>
                        
                        <p className="text-[8px] text-white/70 leading-normal font-medium">
                          1. Cette carte est strictement personnelle, inaliénable et demeure la propriété exclusive de l'association <strong>{settings?.name || "Mutuelle Étoile"}</strong>.
                          <br />
                          2. Elle doit être présentée lors d'émargement des Assemblées Générales ordinaires ainsi que toute demande de financement ou de secours sollicitée.
                          <br />
                          3. En cas de perte ou d'altération de ce badge numérisé, veuillez le notifier dans les meilleurs délais à la commission de secrétariat général du bureau.
                        </p>
                      </div>

                      {/* Card stamp and signatures */}
                      <div className="flex justify-between items-end border-t border-white/10 pt-2.5 text-[8.5px] select-none text-left">
                        <div>
                          <p className="font-semibold text-white/50 block text-[6.5px] uppercase tracking-wider">Siège de l'Association</p>
                          <address className="not-italic text-[8px] text-white/80 font-medium">
                            {settings?.address || "Bureau administratif de Paris"}
                            <br />
                            {settings?.email || "contact@mutuelle-etoile.org"}
                          </address>
                        </div>

                        {includeStamp && (
                          <div className="relative flex items-center justify-center -mb-1">
                            <div className="size-11 rounded-full border-2 border-dashed border-sky-400 flex items-center justify-center opacity-70 rotate-12 scale-103">
                              <span className="text-[7px] font-extrabold text-sky-400 uppercase text-center tracking-tight leading-none">SCEAU<br />MUTUELLE</span>
                            </div>
                          </div>
                        )}

                        <div className="text-right leading-tight mb-0.5">
                          <span className="text-[6px] text-white/40 block font-bold uppercase tracking-wider">CERTIFIÉ PAR</span>
                          <span className="font-bold underline text-white/95">{signatoryName}</span>
                          <p className="text-[6.5px] text-white/50 italic">Le Bureau Général</p>
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              )}

              {/* ========================================================= */}
              {/* DOCUMENT B: FICHE D'ADHÉSION / MEMBERSHIP SUMMARY PRINTED */}
              {/* ========================================================= */}
              {docType === "FICHE" && (
                <div className="w-[595px] min-h-[500px] border border-gray-150 rounded-2xl bg-white p-8 text-slate-800 text-left font-serif leading-relaxed">
                  
                  {/* Stamp Header */}
                  <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5 mb-6">
                    <div>
                      <h2 className="text-md font-bold uppercase text-slate-900">{settings?.name || "MUTUELLE SOLIDARITE"}</h2>
                      <p className="text-[10px] text-gray-500 font-sans not-italic mt-0.5">Arrêté d'Enregistrement : {settings?.registrationNumber}</p>
                      <p className="text-[10px] text-gray-500 font-sans mt-0.5">{settings?.address}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] bg-slate-900 text-white font-sans font-bold px-3 py-1 uppercase tracking-wider">
                        FICHE CONSTITUTIVE D’ADHESION
                      </span>
                      <p className="text-[9px] text-gray-400 font-mono mt-2">Dossier N° : {selectedMember.id.substring(0, 10).toUpperCase()}</p>
                    </div>
                  </div>

                  <center className="my-5 select-none font-sans">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 border-b border-gray-150 pb-1.5 max-w-sm">
                      DOSSIER INDIVIDUEL DE L’ADHÉRENT
                    </h3>
                  </center>

                  {/* Identification sections */}
                  <div className="space-y-5 font-sans text-xs">
                    <div>
                      <h4 className="font-extrabold uppercase text-[9.5px] text-slate-400 border-b border-gray-150 pb-0.5 tracking-wider mb-2.5">
                        1. IDENTIFICATION CIVILE DE L'ENREGISTRÉ
                      </h4>
                      <table className="w-full text-left font-medium text-gray-700 leading-6">
                        <tbody>
                          <tr className="border-b border-slate-100/40">
                            <td className="font-semibold text-gray-400 w-36 py-1">Nom de famille :</td>
                            <td className="font-bold text-gray-900 py-1 uppercase">{selectedMember.lastName}</td>
                            <td className="font-semibold text-gray-400 w-24 py-1">Prénom :</td>
                            <td className="font-bold text-gray-900 py-1">{selectedMember.firstName}</td>
                          </tr>
                          <tr className="border-b border-slate-100/40">
                            <td className="font-semibold text-gray-400 py-1">N° Matricule :</td>
                            <td className="font-mono font-bold text-gray-900 py-1">{selectedMember.matricule}</td>
                            <td className="font-semibold text-gray-400 py-1">Catégorie :</td>
                            <td className="py-1">
                              <span className="bg-sky-50 text-sky-700 font-bold px-1.5 py-0.5 rounded-sm text-[10px]">
                                {selectedMember.category}
                              </span>
                            </td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-gray-400 py-1">Contacts Téléphone :</td>
                            <td className="font-semibold py-1">{selectedMember.phone}</td>
                            <td className="font-semibold text-gray-400 py-1">Date d’intégration :</td>
                            <td className="font-mono py-1">{selectedMember.joinDate}</td>
                          </tr>
                          <tr className="border-b border-slate-100/40">
                            <td className="font-semibold text-gray-400 py-1">Courriel :</td>
                            <td colSpan={3} className="py-1 font-semibold text-gray-800 break-all">{selectedMember.email}</td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-gray-400 py-1">Adresse postale de domicile :</td>
                            <td colSpan={3} className="py-1 font-semibold text-gray-850">{selectedMember.address}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div>
                      <h4 className="font-extrabold uppercase text-[9.5px] text-slate-400 border-b border-gray-150 pb-0.5 tracking-wider mb-2.5">
                        2. SITUATION D'INSCRIPTION & VERSEMENTS
                      </h4>
                      <p className="text-[11px] leading-relaxed text-gray-600 font-normal">
                        L'étudiant ou l’adhérent soussigné <strong>{selectedMember.firstName} {selectedMember.lastName}</strong> certifie être enregistré au grand registre des cotisants pour l'année en cours. Le solde cumulé est historiquement créditeur au profit de la caisse de fonds d'entraide générale de la mutuelle.
                      </p>
                    </div>

                    <div>
                      <h4 className="font-extrabold uppercase text-[9.5px] text-slate-400 border-b border-gray-150 pb-0.5 tracking-wider mb-2.5">
                        3. ENGAGEMENT DE L'ADHÉRENT
                      </h4>
                      <p className="text-[11px] leading-relaxed text-gray-500 italic font-medium">
                        « Je soussigné, {selectedMember.firstName} {selectedMember.lastName}, m'engage formellement à respecter le règlement constitutionnel interne de l'association, à m'acquitter ponctuellement des appels de cotisations de solidarité fixés, et à honorer mes échéances d'emprunt d'entraide consentis. »
                      </p>
                    </div>

                    {/* Stamp & seal signatures */}
                    <div className="flex justify-between items-end pt-12 text-[11px] font-sans text-gray-900 border-t border-gray-150 mt-16 select-none leading-relaxed">
                      <div>
                        <p className="font-bold">L'Adhérent Intéressé :</p>
                        <p className="text-[9.5px] text-gray-400 mt-0.5">Signature émargée :</p>
                        <div className="h-10 mt-2"></div>
                        <p className="text-[9px] text-gray-400 italic">Mention "Lu et approuvé"</p>
                      </div>

                      {includeStamp && (
                        <div className="relative flex items-center justify-center shrink-0">
                          <div className="size-12 rounded-full border-2 border-dashed border-indigo-600 flex items-center justify-center opacity-70 rotate-2">
                            <span className="text-[8px] font-extrabold text-indigo-600 uppercase text-center tracking-tight leading-tight">CERTIFIÉ<br />MUTUELLE</span>
                          </div>
                        </div>
                      )}

                      <div className="text-right leading-tight">
                        <p className="font-bold">Pour le Bureau Général :</p>
                        <div className="h-10 mt-2"></div>
                        <p className="font-semibold text-gray-800 underline">{signatoryName}</p>
                        <p className="text-[9px] text-gray-400 italic">Le Représentant Mandataire</p>
                      </div>
                    </div>

                  </div>

                </div>
              )}

              {/* ========================================================= */}
              {/* DOCUMENT C: REÇU DE VERSEMENT DE COTISATION (RECEIPT)      */}
              {/* ========================================================= */}
              {docType === "RECEIPT" && (
                <div className="w-[500px] border-2 border-dashed border-gray-300 rounded-3xl bg-white p-6 text-slate-800 text-left font-sans shadow-sm">
                  
                  {/* Decorative Scissors */}
                  <div className="absolute top-2.5 left-8 space-x-1 flex items-center text-gray-300 text-[10px] print:hidden">
                    <span className="rotate-90 inline-block font-bold">✂</span>
                    <span>DÉCOUPEZ LE REÇU OFFICIEL DE LA COTISATION</span>
                  </div>

                  <div className="flex justify-between items-start border-b border-slate-200 pb-4 mb-4 mt-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1 px-1.5 bg-slate-900 text-white rounded-lg font-bold text-xs">
                        R
                      </div>
                      <div>
                        <h3 className="font-extrabold text-[12px] uppercase tracking-wider text-slate-900 leading-none">{settings?.shortName || "MUTUELLE"}</h3>
                        <span className="text-[8.5px] text-gray-400 mt-1 block">Récépissé des versements du trésor</span>
                      </div>
                    </div>
                    <div className="text-right leading-tight select-none">
                      <span className="text-[9px] bg-emerald-50 text-emerald-800 font-extrabold px-2.5 py-0.5 rounded-sm uppercase tracking-wide">
                        QUITTANCE DE PAIEMENT
                      </span>
                      <p className="text-[9px] font-mono text-gray-400 mt-2">{receiptNumber}</p>
                    </div>
                  </div>

                  {currentContrib && currentCampaign ? (
                    <div className="space-y-4 text-xs font-medium text-gray-700">
                      
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 flex justify-between items-center text-xs">
                        <div>
                          <span className="text-[9px] text-gray-400 block font-bold uppercase">Membre Cotisant émargé :</span>
                          <strong className="text-gray-900 uppercase font-black">{selectedMember.firstName} {selectedMember.lastName}</strong>
                          <span className="text-[10px] text-gray-400 block font-mono">Matricule: {selectedMember.matricule}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] text-gray-400 block font-bold uppercase">Date Trésorerie :</span>
                          <strong className="font-mono text-slate-800">{currentContrib.datePaid || new Date().toLocaleDateString("fr-FR")}</strong>
                        </div>
                      </div>

                      {/* Receipt body layout */}
                      <table className="w-full text-left my-4 divide-y divide-slate-100">
                        <thead>
                          <tr className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                            <th className="py-2">Motif / Désignation de l'Appel</th>
                            <th className="py-2 text-right">Montant Réglé ({currency})</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          <tr>
                            <td className="py-2.5 text-gray-900 font-bold">
                              {currentCampaign.title}
                              <span className="text-[9px] text-gray-400 block font-normal">Saison administrative {new Date().getFullYear()} - Type: {currentCampaign.type}</span>
                            </td>
                            <td className="py-2.5 text-right font-mono font-black text-emerald-600 text-sm">
                              {formatMoney(currentContrib.amountPaid)}
                            </td>
                          </tr>
                          <tr className="bg-slate-50 font-bold text-gray-950 font-sans">
                            <td className="py-2 pl-2">SOLDE CRÉDITEUR A VALER :</td>
                            <td className="py-2 text-right pr-2 text-emerald-700">{formatMoney(currentContrib.amountPaid)}</td>
                          </tr>
                        </tbody>
                      </table>

                      <div className="p-3 bg-emerald-50/20 text-[10.5px] text-emerald-900 border border-emerald-100/30 rounded-xl leading-relaxed">
                        ✓ <strong>Statut : PAYEMENT INTÉGRAL ENREGISTRÉ.</strong> Cette quittance libère définitivement la créance de l’adhérent au titre de la campagne <strong>{currentCampaign.title}</strong> du registre comptable général de la mutuelle.
                      </div>

                      {/* Signatory space */}
                      <div className="flex justify-between items-end pt-5 text-[10px] border-t border-slate-100 select-none">
                        <div>
                          <p className="font-bold">Signature de l'adhérent :</p>
                          <div className="h-8"></div>
                        </div>

                        {includeStamp && (
                          <div className="relative flex items-center justify-center">
                            <div className="size-10 rounded-full border border-dashed border-emerald-600 flex items-center justify-center opacity-60 rotate-6">
                              <span className="text-[6.5px] font-black text-emerald-600 uppercase text-center leading-none">CAISSIER<br />TREASURY</span>
                            </div>
                          </div>
                        )}

                        <div className="text-right leading-tight">
                          <p className="font-bold">Pour acquit, le trésorier :</p>
                          <div className="h-8"></div>
                          <span className="font-bold text-slate-800 underline">{signatoryName}</span>
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="py-10 text-center text-gray-400 flex flex-col justify-center items-center font-sans">
                      <Coins className="size-10 text-gray-300 stroke-1 block mb-2" />
                      <p className="text-[11px] font-bold text-gray-500">Aucun Versement de Cotisation Sélectionné</p>
                      <p className="text-[9.5px] text-gray-400 max-w-[200px] mt-0.5">Veuillez choisir un appel de versement existant dans le volet de gauche.</p>
                    </div>
                  )}

                </div>
              )}

              {/* ========================================================= */}
              {/* DOCUMENT D: CONTRAT DE PRÊT / CRÉDIT D'ENTRAIDE (LOAN CONTR) */}
              {/* ========================================================= */}
              {docType === "LOAN_CONTRACT" && (
                <div className="w-[595px] min-h-[500px] border border-gray-150 rounded-2xl bg-white p-8 text-slate-800 text-left font-serif leading-relaxed">
                  
                  {/* Stamp Header */}
                  <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5 mb-6 select-none font-sans">
                    <div>
                      <h2 className="text-md font-bold uppercase text-slate-900">{settings?.name || "MUTUELLE SOLIDARITE"}</h2>
                      <p className="text-[10px] text-gray-400 not-italic mt-0.5">Fonds de Solidarité & de Crédit Social Communautaire</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] bg-slate-900 text-white font-sans font-extrabold px-3 py-1 uppercase tracking-wider">
                        CONTRAT SOLENNEL DE CRÉDIT D'ENTRAIDE
                      </span>
                      <p className="text-[9px] font-mono text-gray-450 mt-1.5">{contractNumber}</p>
                    </div>
                  </div>

                  <center className="my-5 select-none font-sans">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 border-b border-gray-150 pb-1.5 max-w-sm">
                      ACCORD DE FINANCEMENT SOLIDE & PLAN DE REMBOURSEMENT
                    </h3>
                  </center>

                  {currentLoan ? (
                    <div className="space-y-4 font-sans text-xs">
                      
                      <div className="text-[11px] leading-relaxed text-gray-700">
                        Entre l'association d'épargne et de crédit mutuel <strong>{settings?.name}</strong> d'une part,
                        et l'adhérent soussigné <strong>M./Mme {selectedMember.firstName} {selectedMember.lastName}</strong> (N° Matricule : {selectedMember.matricule}), d'autre part, il a été convenu et consenti l'attribution d'un prêt de solidarité sous conditions officielles ci-après énumérées :
                      </div>

                      {/* Summary conditions */}
                      <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 grid grid-cols-2 lg:grid-cols-4 gap-4 font-sans text-left">
                        <div>
                          <span className="text-[8.5px] text-gray-400 block font-bold uppercase tracking-wider">Capital Principal</span>
                          <strong className="text-xs font-bold text-gray-905 text-indigo-700">{formatMoney(currentLoan.amount)}</strong>
                        </div>
                        <div>
                          <span className="text-[8.5px] text-gray-400 block font-bold uppercase tracking-wider">Taux Commis flat</span>
                          <strong className="text-xs font-bold text-gray-905">{currentLoan.rate} % Mensuel</strong>
                        </div>
                        <div>
                          <span className="text-[8.5px] text-gray-400 block font-bold uppercase tracking-wider">Échéance Accords</span>
                          <strong className="text-xs font-bold text-gray-905">{currentLoan.durationMonths} Mois</strong>
                        </div>
                        <div>
                          <span className="text-[8.5px] text-gray-400 block font-bold uppercase tracking-wider">Objet d'attribution</span>
                          <strong className="text-xs font-semibold text-slate-700 block truncate">{currentLoan.purpose}</strong>
                        </div>
                      </div>

                      {/* Amortization schedule block */}
                      <div>
                        <h4 className="font-extrabold uppercase text-[9.5px] text-indigo-500 border-b border-indigo-150 pb-0.5 tracking-wider mb-2 select-none">
                          TABLEAU AMORTISSEMENT ESTIMATIF DES RECOUVRÈLEMENTS
                        </h4>
                        
                        <div className="overflow-x-auto text-[10px] border border-gray-50 rounded-lg max-h-[160px]">
                          <table className="w-full text-left font-medium text-gray-700">
                            <thead>
                              <tr className="bg-gray-50 border-b border-gray-100 font-bold p-1">
                                <th className="p-1.5">Échéance</th>
                                <th className="p-1.5 text-right">Remb. Principal</th>
                                <th className="p-1.5 text-right">Intérêt de Solidarité</th>
                                <th className="p-1.5 text-right">Dîme Mensuelle due</th>
                                <th className="p-1.5 text-right">Capital Restant Dû</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 font-mono text-[10px]">
                              {amortizationTable.map((row) => (
                                <tr key={row.month} className="hover:bg-slate-50/30">
                                  <td className="p-1.5 font-bold font-sans">Mois n°{row.month}</td>
                                  <td className="p-1.5 text-right">{formatMoney(row.principal)}</td>
                                  <td className="p-1.5 text-right text-amber-600">{formatMoney(row.interest)}</td>
                                  <td className="p-1.5 text-right text-indigo-700 font-bold">{formatMoney(row.total)}</td>
                                  <td className="p-1.5 text-right text-gray-400">{formatMoney(row.remaining)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Legal stipulations */}
                      <div>
                        <h4 className="font-extrabold uppercase text-[9.5px] text-slate-400 border-b border-gray-150 pb-0.5 tracking-wider mb-1.5 select-none">
                          CONDITIONS GÉNÉRALES ET DISPOSITIONS DE RECOUVREMENT
                        </h4>
                        <p className="text-[10px] leading-relaxed text-gray-500 leading-normal">
                          Les versements mensuels d’amortissements de ce prêt sont payables à partir du {currentLoan.startDate || new Date().toLocaleDateString("fr-FR")}. Tout retard donne lieu à l'application de clauses d'entraves solidaires convenues conformément aux conventions d'adhésion communes.
                        </p>
                      </div>

                      {/* Signatures */}
                      <div className="flex justify-between items-end pt-12 text-[11px] font-sans text-gray-900 border-t border-gray-150 mt-16 select-none font-sans leading-relaxed">
                        <div>
                          <p className="font-bold">L'Emprunteur Émargeur :</p>
                          <p className="text-[9px] text-gray-400 mt-0.5">Écrivaillant "Lu et approuvé" :</p>
                          <div className="h-10 mt-1"></div>
                          <p className="text-[10px] font-bold uppercase">{selectedMember.firstName} {selectedMember.lastName}</p>
                        </div>

                        {includeStamp && (
                          <div className="relative flex items-center justify-center shrink-0">
                            <div className="size-11 rounded-full border-2 border-dashed border-sky-600 flex items-center justify-center rotate-12 opacity-60">
                              <span className="text-[7.5px] font-extrabold text-sky-600 uppercase text-center tracking-tight leading-none">SCEAU<br />CRÉDIT</span>
                            </div>
                          </div>
                        )}

                        <div className="text-right leading-tight">
                          <p className="font-bold">Pour le Bureau Général :</p>
                          <div className="h-10 mt-1"></div>
                          <p className="font-semibold text-gray-800 underline">{signatoryName}</p>
                          <p className="text-[9px] text-gray-400 italic">Le Mandataire Agréé</p>
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="py-20 text-center text-gray-400 flex flex-col justify-center items-center select-none font-sans">
                      <HandCoins className="size-10 text-gray-300 stroke-1 block mb-2" />
                      <p className="text-[11px] font-bold text-gray-500">Aucun Emprunt Approuvé Disponible</p>
                      <p className="text-[9.5px] text-gray-400 max-w-[210px] mt-0.5">Cet adhérent ne possède aucun dossier de prêt consenti pour éditer un contrat d'entraide formalisé.</p>
                    </div>
                  )}

                </div>
              )}

            </div>

          </div>

        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400 select-none">
          <BookOpen className="size-12 text-gray-200 stroke-1 mx-auto mb-3" />
          <h3 className="font-bold text-gray-700 text-xs">Aucun Membre Disponible</h3>
          <p className="text-[11px] text-gray-400 mt-1">Veuillez d'abord à ce que votre registre de membres contienne des adhérents enregistrés.</p>
        </div>
      )}

    </div>
  );
};
