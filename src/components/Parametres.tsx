/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { useAppState } from "../data/StateContext";
import { AssociationSettings, AppUser, UserRole } from "../types";
import { SUPABASE_SQL_SCHEMA } from "../lib/supabase";
import { 
  Settings, 
  Building, 
  Wallet, 
  Mail, 
  Phone, 
  MapPin, 
  Clipboard, 
  Save, 
  Download, 
  Upload, 
  Check, 
  AlertCircle, 
  UserCheck, 
  MessageSquare,
  Sparkles,
  Info,
  Users,
  Shield,
  Trash2,
  Plus,
  Edit2,
  Database,
  RefreshCw,
  Image
} from "lucide-react";

export const Parametres: React.FC = () => {
  const { 
    settings, 
    updateSettings, 
    currency, 
    members, 
    campaigns, 
    loans, 
    assemblies, 
    transactions, 
    contributions,
    resetToDefault,
    users,
    currentUser,
    addUser,
    updateUser,
    deleteUser,
    supabaseEnabled,
    setSupabaseEnabled,
    supabaseStatus,
    supabaseError,
    triggerSupabaseUpload,
    triggerSupabaseDownload
  } = useAppState();

  const [name, setName] = useState(settings.name);
  const [shortName, setShortName] = useState(settings.shortName);
  const [registrationNumber, setRegistrationNumber] = useState(settings.registrationNumber);
  const [address, setAddress] = useState(settings.address);
  const [email, setEmail] = useState(settings.email);
  const [phone, setPhone] = useState(settings.phone);
  const [bankRib, setBankRib] = useState(settings.bankRib);
  const [presidentName, setPresidentName] = useState(settings.presidentName);
  const [treasurerName, setTreasurerName] = useState(settings.treasurerName);
  const [defaultLoanRate, setDefaultLoanRate] = useState(settings.defaultLoanRate.toString());
  const [defaultLoanDuration, setDefaultLoanDuration] = useState(settings.defaultLoanDuration.toString());
  const [defaultContributionAmount, setDefaultContributionAmount] = useState(settings.defaultContributionAmount.toString());
  const [alertEmailTemplate, setAlertEmailTemplate] = useState(settings.alertEmailTemplate);
  const [alertWhatsAppTemplate, setAlertWhatsAppTemplate] = useState(settings.alertWhatsAppTemplate);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl || "");

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<"PROFELE" | "REGUL" | "COMM" | "SYSTEM" | "USERS" | "SUPABASE">("PROFELE");
  
  // States for user form
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [formUsername, setFormUsername] = useState("");
  const [formFullName, setFormFullName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formRole, setFormRole] = useState<UserRole>("MEMBRE");
  const [formAssociatedMemberId, setFormAssociatedMemberId] = useState("");
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [userError, setUserError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncSuccess, setSyncSuccess] = useState<string | null>(null);

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        alert("L'image est trop volumineuse (maximum 1 Mo) pour être sauvegardée localement dans le navigateur.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setLogoUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: AssociationSettings = {
      name,
      shortName,
      registrationNumber,
      address,
      email,
      phone,
      bankRib,
      presidentName,
      treasurerName,
      defaultLoanRate: parseFloat(defaultLoanRate) || 0,
      defaultLoanDuration: parseInt(defaultLoanDuration) || 6,
      defaultContributionAmount: parseFloat(defaultContributionAmount) || 150,
      alertEmailTemplate,
      alertWhatsAppTemplate,
      logoUrl
    };
    updateSettings(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // Export database backup as standard JSON
  const handleExportBackup = () => {
    const data = {
      mutual_currency: currency,
      mutual_members: members,
      mutual_campaigns: campaigns,
      mutual_loans: loans,
      mutual_assemblies: assemblies,
      mutual_transactions: transactions,
      mutual_contributions: contributions,
      mutual_settings: settings
    };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `associa_mutual_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import database backup from uploaded file
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files.length > 0) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          
          if (parsed.mutual_members) localStorage.setItem("mutual_members", JSON.stringify(parsed.mutual_members));
          if (parsed.mutual_campaigns) localStorage.setItem("mutual_campaigns", JSON.stringify(parsed.mutual_campaigns));
          if (parsed.mutual_loans) localStorage.setItem("mutual_loans", JSON.stringify(parsed.mutual_loans));
          if (parsed.mutual_assemblies) localStorage.setItem("mutual_assemblies", JSON.stringify(parsed.mutual_assemblies));
          if (parsed.mutual_transactions) localStorage.setItem("mutual_transactions", JSON.stringify(parsed.mutual_transactions));
          if (parsed.mutual_contributions) localStorage.setItem("mutual_contributions", JSON.stringify(parsed.mutual_contributions));
          if (parsed.mutual_settings) localStorage.setItem("mutual_settings", JSON.stringify(parsed.mutual_settings));
          if (parsed.mutual_currency) localStorage.setItem("mutual_currency", parsed.mutual_currency);

          alert("Base de données importée avec succès ! L'application va se recharger pour appliquer les changements.");
          window.location.reload();
        } catch (error) {
          alert("Erreur lors de l'importation. Veuillez vérifier que le fichier JSON respecte le format d'export de l'application.");
        }
      };
    }
  };

  // Quick helper to fill with test values
  const loadDefaultTemplateVariables = (tType: "EMAIL" | "WA") => {
    if (tType === "EMAIL") {
      setAlertEmailTemplate(
        "Bonjour {firstName} {lastName},\n\nSauf erreur ou omission de notre part, nous constatons que votre compte d'adhérent présente un solde restant dû de {amountDue}.\n\nDétails des retards :\n{details}\n\nNous vous prions de régulariser cette situation sous référence par virement bancaire sur notre RIB : {bankRib}.\n\nPour toute question, vous pouvez contacter notre Trésorière Générale, {treasurerName}.\n\nCordialement,\nLe Bureau Administratif de {name}."
      );
    } else {
      setAlertWhatsAppTemplate(
        "*🚨 ALERTE RAPPEL - {shortName}*\n\nCher(e) *{firstName} Corporate {lastName}*,\n\nNous vous informons d'un impayé d'un montant total de *{amountDue}*.\n\nRetards :\n{details}\n\nMerci de vous rapprocher du bureau du Trésorier ou d'effectuer un virement de régularisation ({bankRib}).\n\n_Cordialement,_"
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-6">
        
        {/* Navigation panel */}
        <div className="w-full md:w-56 space-y-1 shrink-0 bg-white rounded-2xl border border-gray-100 p-4.5 shadow-xs select-none">
          <button
            onClick={() => setActiveTab("PROFELE")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all ${
              activeTab === "PROFELE" ? "bg-slate-900 text-white" : "text-gray-500 hover:bg-slate-50"
            }`}
          >
            <Building className="size-4 shrink-0" />
            Profil Associatif
          </button>
          
          <button
            onClick={() => setActiveTab("REGUL")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all ${
              activeTab === "REGUL" ? "bg-slate-900 text-white" : "text-gray-500 hover:bg-slate-50"
            }`}
          >
            <Wallet className="size-4 shrink-0" />
            Règles & Tarification
          </button>

          <button
            onClick={() => setActiveTab("COMM")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all ${
              activeTab === "COMM" ? "bg-slate-900 text-white" : "text-gray-500 hover:bg-slate-50"
            }`}
          >
            <MessageSquare className="size-4 shrink-0 text-amber-500" />
            Modèles de Message
          </button>

          <button
            onClick={() => setActiveTab("SYSTEM")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all ${
              activeTab === "SYSTEM" ? "bg-slate-900 text-white" : "text-gray-500 hover:bg-slate-50"
            }`}
          >
            <Settings className="size-4 shrink-0" />
            Système & Sauvegarde
          </button>

          <button
            onClick={() => setActiveTab("USERS")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all ${
              activeTab === "USERS" ? "bg-slate-900 text-white" : "text-gray-500 hover:bg-slate-50"
            }`}
          >
            <Users className="size-4 shrink-0 text-indigo-500" />
            Utilisateurs & Rôles
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("SUPABASE")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all ${
              activeTab === "SUPABASE" ? "bg-emerald-600 text-white shadow-xs" : "text-emerald-600 hover:bg-emerald-50"
            }`}
          >
            <Database className="size-4 shrink-0 animate-pulse text-emerald-500 active:rotate-185 duration-1000" />
            Base de données Supabase
          </button>

          <div className="pt-4 border-t border-gray-50 mt-4 px-1">
            <h4 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">État local</h4>
            <ul className="text-[10px] text-gray-400 mt-2 space-y-1 font-mono">
              <li>• Adhérents : {members.length}</li>
              <li>• Utilisateurs : {users.length}</li>
              <li>• Prêts encours : {loans.filter(l=>l.status === "EN_COURS").length}</li>
              <li>• Comptes : {transactions.length} écritures</li>
            </ul>
          </div>
        </div>

        {/* Action Panel Form fields */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 p-6 shadow-xs leading-normal">
          <form onSubmit={handleSave} className="space-y-6">
            
            {activeTab === "PROFELE" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Identité & Signature Juridique</h3>
                  <p className="text-xs text-gray-400">Ces informations figureront sur vos états individuels édités, quittances de paiement, et ordres de versement.</p>
                </div>

                {/* Logo Editor Card */}
                <div id="settings-logo-editor" className="bg-slate-50 border border-slate-150 p-4.5 rounded-2xl flex flex-col sm:flex-row gap-5 items-start sm:items-center">
                  <div className="flex flex-col items-center shrink-0">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2">Aperçu du Logo</span>
                    <div className="size-16 rounded-2xl bg-slate-200 border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                      {logoUrl ? (
                        <img src={logoUrl} className="w-full h-full object-cover" alt="Logo de l'association" referrerPolicy="no-referrer" />
                      ) : (
                        <Building className="size-8 text-slate-400 shrink-0" />
                      )}
                    </div>
                  </div>

                  <div className="flex-1 space-y-3 w-full">
                    <div>
                      <h4 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                        <Image className="size-4 text-indigo-600" /> Logo de l'Association
                      </h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">Personnalisez l'emblème affiché dans la barre latérale et sur l'ensemble de vos documents officiels.</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="bg-white hover:bg-gray-50 text-slate-900 border border-gray-200 font-bold px-3 py-1.5 rounded-xl text-[11px] flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <Upload className="size-3.5 text-indigo-600" /> Choisir une image...
                      </button>
                      <input
                        type="file"
                        ref={logoInputRef}
                        onChange={handleLogoFileChange}
                        accept="image/*"
                        className="hidden"
                      />

                      {logoUrl && (
                        <button
                          type="button"
                          onClick={() => setLogoUrl("")}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-150 font-bold px-3 py-1.5 rounded-xl text-[11px] flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="size-3.5" /> Revenir à l'icône
                        </button>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] text-gray-400 uppercase font-bold">Ou spécifier une URL d'image directe</label>
                      <input
                        type="url"
                        placeholder="https://exemple.com/logo.png"
                        value={logoUrl.startsWith("data:") ? "" : logoUrl}
                        onChange={(e) => setLogoUrl(e.target.value)}
                        className="w-full bg-white border border-gray-200 p-2 rounded-xl text-[11px] text-gray-700 focus:outline-hidden placeholder:text-gray-400 font-mono"
                      />
                      {logoUrl.startsWith("data:") && (
                        <span className="text-[9px] text-emerald-600 block leading-tight">✓ Image encodée localement en Base64</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Raison Sociale Complète</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs text-gray-850 font-semibold focus:bg-white focus:outline-hidden"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Dénomination Courte / Sigle</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs text-gray-850 font-semibold focus:bg-white focus:outline-hidden"
                      value={shortName}
                      onChange={(e) => setShortName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Numéro d’agrément / matricule d’association</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs text-gray-850 font-mono focus:bg-white focus:outline-hidden"
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Adresse Géographique</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs text-gray-850 focus:bg-white focus:outline-hidden"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Adresse de contact (E-mail)</label>
                    <input
                      type="email"
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs text-gray-850 focus:bg-white focus:outline-hidden"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Téléphone Administratif</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs text-gray-850 focus:bg-white focus:outline-hidden"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase font-bold">Coordonnées Bancaires (RIB / IBAN / Clé)</label>
                  <input
                    type="text"
                    className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-xl text-xs text-gray-850 font-mono tracking-widest focus:bg-white focus:outline-hidden"
                    value={bankRib}
                    onChange={(e) => setBankRib(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Nom du/de la Président(e)</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs text-slate-800 font-semibold focus:bg-white"
                      value={presidentName}
                      onChange={(e) => setPresidentName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Nom du/de la Trésorière Générale</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs text-slate-800 font-semibold focus:bg-white"
                      value={treasurerName}
                      onChange={(e) => setTreasurerName(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "REGUL" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Règlement Intérieur & Coefficients</h3>
                  <p className="text-xs text-gray-400">Configurez les valeurs par défaut suggérées lors de la saisie d’appels de fonds ou de délibération de prêts.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Taux d’intérêt Prêt d’Entraide (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs text-right font-bold focus:bg-white focus:outline-hidden"
                      value={defaultLoanRate}
                      onChange={(e) => setDefaultLoanRate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Durée de Prêt par Défaut (Mois)</label>
                    <select
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs text-gray-700 font-semibold focus:bg-white"
                      value={defaultLoanDuration}
                      onChange={(e) => setDefaultLoanDuration(e.target.value)}
                    >
                      <option value="3">3 Mois</option>
                      <option value="6">6 Mois</option>
                      <option value="12">12 Mois</option>
                      <option value="24">24 Mois</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Cotisation Fixe Mensuelle ({currency})</label>
                    <input
                      type="number"
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs text-right font-bold focus:bg-white focus:outline-hidden"
                      value={defaultContributionAmount}
                      onChange={(e) => setDefaultContributionAmount(e.target.value)}
                    />
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex gap-3 text-xs text-slate-600 mt-2">
                  <Info className="size-4.5 text-slate-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800">Note de révision financière</span>
                    <p className="text-[11px] text-gray-400 mt-0.5 leading-normal">
                      Ces taux et montants font l'objet d'une délibération souveraine en séance d'Assemblée Générale Ordinaire. La modification de ces paramètres n'altère pas les crédits en cours ou les cotisations déjà échues, mais régira les futurs appels.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "COMM" && (
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Variables de Courriers & Relances</h3>
                    <p className="text-xs text-gray-400">Modifiez la structure narrative de vos courriels et relances SMS ou WhatsApp.</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => loadDefaultTemplateVariables("EMAIL")}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-[10px] px-2 py-1 rounded-md"
                    >
                      Défaut Email
                    </button>
                    <button
                      type="button"
                      onClick={() => loadDefaultTemplateVariables("WA")}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-[10px] px-2 py-1 rounded-md"
                    >
                      Défaut WhatsApp
                    </button>
                  </div>
                </div>

                <div className="bg-amber-50/50 border border-amber-100 text-[10px] text-amber-800 p-3 rounded-lg leading-normal flex items-start gap-1.5 font-medium">
                  <Sparkles className="size-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Balises utilisables :</span>
                    <p className="mt-0.5 font-mono">{"{firstName} = Prénom | {lastName} = Nom | {amountDue} = Solde dû | {details} = Lignes de retards | {bankRib} = RIB de la mutuelle | {name} = Raison sociale | {shortName} = Sigle | {treasurerName} = Trésorier(e)"}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold flex items-center justify-between">
                      <span>Gabarit De Courriel de Relance</span>
                    </label>
                    <textarea
                      rows={6}
                      className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-xl text-xs font-mono leading-relaxed focus:bg-white focus:outline-hidden"
                      value={alertEmailTemplate}
                      onChange={(e) => setAlertEmailTemplate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Gabarit De Message WhatsApp / SMS</label>
                    <textarea
                      rows={5}
                      className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-xl text-xs font-mono leading-relaxed focus:bg-white focus:outline-hidden"
                      value={alertWhatsAppTemplate}
                      onChange={(e) => setAlertWhatsAppTemplate(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "SYSTEM" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Administration Technique & Sauvegarde</h3>
                  <p className="text-xs text-gray-400">Exportez exhaustivement la base associative pour archivage ou basculez d’un ordinateur à un autre.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
                  {/* Backup Card */}
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 space-y-3.5">
                    <div>
                      <h4 className="font-bold text-xs text-slate-800">Télécharger la base</h4>
                      <p className="text-[10px] text-gray-400 mt-1">Génère un fichier de secours au format JSON contenant la totalité des registres financiers, des adhérents, et des délibérations.</p>
                    </div>

                    <button
                      type="button"
                      onClick={handleExportBackup}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 cursor-pointer"
                    >
                      <Download className="size-4" /> Exporter la base (.JSON)
                    </button>
                  </div>

                  {/* Restore Card */}
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 space-y-3.5">
                    <div>
                      <h4 className="font-bold text-xs text-slate-800">Restaurer / Importer une base</h4>
                      <p className="text-[10px] text-gray-400 mt-1">Chargez un fichier d'export d'AssociaMutual pour restaurer les comptes en cas de crash matériel ou réinstallation physique.</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-white hover:bg-gray-50 text-slate-900 border border-gray-200 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-xs"
                      >
                        <Upload className="size-4 text-emerald-600" /> Charger un fichier...
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImportBackup}
                        accept=".json"
                        className="hidden"
                      />
                    </div>
                  </div>
                </div>

                <div className="outline-dashed outline-gray-200 outline-offset-2 rounded-xl p-5 mt-4 space-y-2.5">
                  <div className="flex gap-1.5 items-center text-rose-600 font-bold text-xs">
                    <AlertCircle className="size-4 shrink-0" />
                    <span>Zone de Danger</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-normal">
                    L'action de réinitialisation restaurera tous les membres d'essais initiaux et effacera l'historique de paiement en cours sur cet équipement informatique. Cette manipulation est définitive.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Confirmez-vous le retour à l'état initial d'usine ? Toutes les modifications locales et paramètres de l'association seront gommés.")) {
                        resetToDefault();
                        window.location.reload();
                      }
                    }}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[10px] uppercase tracking-wider px-3.5 py-2 rounded-xl border border-rose-200 cursor-pointer"
                  >
                    Effacer et Réinitialiser d'Usine
                  </button>
                </div>
              </div>
            )}

            {activeTab === "USERS" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Utilisateurs et Rôles de Sécurité</h3>
                    <p className="text-xs text-gray-400">Gérez les comptes d’accès à la plateforme et attribuez les rôles directoriaux.</p>
                  </div>
                  {!isAddingUser && !editingUserId && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormUsername("");
                        setFormFullName("");
                        setFormEmail("");
                        setFormRole("MEMBRE");
                        setFormAssociatedMemberId("");
                        setIsAddingUser(true);
                        setUserError("");
                      }}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3 py-1.5 rounded-xl flex items-center gap-1 transition-all"
                    >
                      <Plus className="size-4" /> Nouvel Utilisateur
                    </button>
                  )}
                </div>

                {/* Role descriptions box */}
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  <div className="bg-rose-50/50 border border-rose-100 p-2 rounded-xl text-center">
                    <span className="text-[10px] font-bold text-rose-700 uppercase block select-none">ADMIN</span>
                    <span className="text-[9px] text-gray-500 leading-tight block mt-1 select-none">Accès complet, configuration technique et gestion des comptes.</span>
                  </div>
                  <div className="bg-purple-50 border border-purple-100 p-2 rounded-xl text-center">
                    <span className="text-[10px] font-bold text-purple-700 uppercase block select-none">PRÉSIDENT</span>
                    <span className="text-[9px] text-gray-500 leading-tight block mt-1 select-none">Gouvernance. Approbation finale des crédits, arbitrage de séance.</span>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-100 p-2 rounded-xl text-center">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase block select-none">TRÉSORIER</span>
                    <span className="text-[9px] text-gray-500 leading-tight block mt-1 select-none">Operations. Saisie comptable, paiements et encours.</span>
                  </div>
                  <div className="bg-blue-50 border border-blue-100 p-2 rounded-xl text-center">
                    <span className="text-[10px] font-bold text-blue-700 uppercase block select-none">SECRÉTAIRE</span>
                    <span className="text-[9px] text-gray-500 leading-tight block mt-1 select-none">Admissions et registre, procès verbaux d'AG.</span>
                  </div>
                  <div className="bg-slate-100 border border-slate-250 p-2 rounded-xl text-center">
                    <span className="text-[10px] font-bold text-slate-700 uppercase block select-none">MEMBRE</span>
                    <span className="text-[9px] text-gray-500 leading-tight block mt-1 select-none">Espace individuel et consultation de ses encours personnels.</span>
                  </div>
                </div>

                {/* Form to add or edit user */}
                {(isAddingUser || editingUserId) && (
                  <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl space-y-4">
                    <h4 className="text-xs font-bold text-slate-850">
                      {editingUserId ? "⚙️ Modifier le profil d'accès" : "✨ Indexer un nouvel accès"}
                    </h4>
                    
                    {userError && (
                      <div className="text-[11px] text-rose-600 bg-rose-50 border border-rose-100 p-2 rounded-xl font-bold">
                        {userError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">Identifiant unique (Login)</label>
                        <input
                          type="text"
                          required
                          className="w-full bg-white border border-gray-200 p-2 rounded-xl text-xs font-semibold focus:outline-hidden text-slate-800"
                          value={formUsername}
                          onChange={(e) => setFormUsername(e.target.value.toLowerCase().replace(/\s+/g, ""))}
                          placeholder="ex: amadou"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">Nom Complet</label>
                        <input
                          type="text"
                          required
                          className="w-full bg-white border border-gray-200 p-2 rounded-xl text-xs font-semibold focus:outline-hidden text-slate-800"
                          value={formFullName}
                          onChange={(e) => setFormFullName(e.target.value)}
                          placeholder="ex: Amadou Diallo"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">Adresse E-mail</label>
                        <input
                          type="email"
                          required
                          className="w-full bg-white border border-gray-200 p-2 rounded-xl text-xs font-semibold focus:outline-hidden text-slate-800"
                          value={formEmail}
                          onChange={(e) => setFormEmail(e.target.value)}
                          placeholder="ex: a.diallo@email.com"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">Rôle / habilitations</label>
                        <select
                          className="w-full bg-white border border-gray-200 p-2 rounded-xl text-xs font-semibold text-slate-805 text-slate-800"
                          value={formRole}
                          onChange={(e) => {
                            const selectedRole = e.target.value as UserRole;
                            setFormRole(selectedRole);
                            if (selectedRole !== "MEMBRE") {
                              setFormAssociatedMemberId("");
                            }
                          }}
                        >
                          <option value="ADMIN">ADMINISTRATEUR (Complet)</option>
                          <option value="PRESIDENT">PRÉSIDENT (Gouvernance)</option>
                          <option value="TRESORIER">TRÉSORIER (Finances)</option>
                          <option value="SECRETAIRE">SECRÉTAIRE (Pv & Registres)</option>
                          <option value="MEMBRE">MEMBRE (Espace restreint personnel)</option>
                        </select>
                      </div>
                    </div>

                    {formRole === "MEMBRE" && (
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">Lier à la fiche de l'Adhérent</label>
                        <select
                          className="w-full bg-white border border-gray-200 p-2.5 rounded-xl text-xs font-semibold text-slate-800"
                          value={formAssociatedMemberId}
                          onChange={(e) => {
                            const memId = e.target.value;
                            setFormAssociatedMemberId(memId);
                            // Auto fill full name and email if empty
                            const matched = members.find(m => m.id === memId);
                            if (matched) {
                              if (!formFullName) setFormFullName(`${matched.firstName} ${matched.lastName}`);
                              if (!formEmail) setFormEmail(matched.email);
                            }
                          }}
                        >
                          <option value="">-- Choisir l'adhérent associé --</option>
                          {members.map(m => (
                            <option key={m.id} value={m.id}>
                              {m.firstName} {m.lastName} ({m.matricule})
                            </option>
                          ))}
                        </select>
                        <span className="text-[10px] text-gray-400 block mt-0.5">Le membre lié observera un tableau de bord filtré uniquement sur sa situation propre.</span>
                      </div>
                    )}

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingUser(false);
                          setEditingUserId(null);
                        }}
                        className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
                      >
                        Annuler
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!formUsername) {
                            setUserError("L'identifiant de connexion est requis.");
                            return;
                          }
                          if (!formFullName) {
                            setUserError("Le nom complet est requis.");
                            return;
                          }
                          
                          const dup = users.find(u => u.username === formUsername && u.id !== editingUserId);
                          if (dup) {
                            setUserError("Cet identifiant est déjà utilisé.");
                            return;
                          }

                          if (editingUserId) {
                            updateUser({
                              id: editingUserId,
                              username: formUsername,
                              fullName: formFullName,
                              email: formEmail,
                              role: formRole,
                              associatedMemberId: formRole === "MEMBRE" ? formAssociatedMemberId : undefined,
                              isActive: true
                            });
                          } else {
                            addUser({
                              username: formUsername,
                              fullName: formFullName,
                              email: formEmail,
                              role: formRole,
                              associatedMemberId: formRole === "MEMBRE" ? formAssociatedMemberId : undefined,
                              isActive: true
                            });
                          }

                          setIsAddingUser(false);
                          setEditingUserId(null);
                          setUserError("");
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
                      >
                        {editingUserId ? "Sauvegarder" : "Créer l'accès"}
                      </button>
                    </div>
                  </div>
                )}

                {/* Users List Table */}
                <div className="overflow-x-auto rounded-xl border border-gray-150">
                  <table className="w-full text-left border-collapse bg-white">
                    <thead>
                      <tr className="bg-gray-50 text-[10px] text-gray-400 uppercase font-bold tracking-wider select-none border-b border-gray-150">
                        <th className="p-3">Identifiant unique</th>
                        <th className="p-3">Utilisateur</th>
                        <th className="p-3">Rôle / habilitations</th>
                        <th className="p-3">Type Accès</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-xs">
                      {users.map((u) => {
                        const isSelf = currentUser?.id === u.id;
                        let roleColor = "bg-slate-100 text-slate-700";
                        if (u.role === "ADMIN") roleColor = "bg-rose-100 text-rose-700 font-bold";
                        else if (u.role === "PRESIDENT") roleColor = "bg-purple-100 text-purple-700 font-bold";
                        else if (u.role === "TRESORIER") roleColor = "bg-emerald-100 text-emerald-700 font-bold";
                        else if (u.role === "SECRETAIRE") roleColor = "bg-blue-100 text-blue-700 font-bold";

                        const matchedMember = u.associatedMemberId 
                          ? members.find(m => m.id === u.associatedMemberId) 
                          : null;

                        return (
                          <tr key={u.id} className="hover:bg-slate-50/50">
                            <td className="p-3">
                              <span className="font-mono font-bold text-gray-800 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded-md">{u.username}</span>
                              <span className="text-[10px] text-gray-400 block mt-1">{u.email}</span>
                            </td>
                            <td className="p-3">
                              <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                                {u.fullName}
                                {isSelf && (
                                  <span className="text-[9px] bg-slate-900 text-white px-1.5 py-0.2 rounded-md font-bold">Session Active</span>
                                )}
                              </span>
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] ${roleColor}`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="p-3 font-medium">
                              {u.role === "MEMBRE" && matchedMember ? (
                                <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-55/50 border border-indigo-100 px-1.5 py-0.5 rounded-md">
                                  🔗 Lié à : {matchedMember.firstName} {matchedMember.lastName}
                                </span>
                              ) : u.role === "MEMBRE" ? (
                                <span className="text-amber-600 bg-amber-55/50 border border-amber-100 px-1.5 py-0.5 rounded-md text-[10px]">⚠️ Membre non lié</span>
                              ) : (
                                <span className="text-slate-400 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded-md text-[10px]">Accès Multi-Fiches Global</span>
                              )}
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingUserId(u.id);
                                    setFormUsername(u.username);
                                    setFormFullName(u.fullName);
                                    setFormEmail(u.email);
                                    setFormRole(u.role);
                                    setFormAssociatedMemberId(u.associatedMemberId || "");
                                    setIsAddingUser(false);
                                    setUserError("");
                                  }}
                                  className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-indigo-600 cursor-pointer"
                                  title="Modifier"
                                >
                                  <Edit2 className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={isSelf}
                                  onClick={() => {
                                    if (confirm(`Êtes-vous certain de vouloir révoquer l'accès pour l'utilisateur ${u.fullName} ?`)) {
                                      deleteUser(u.id);
                                    }
                                  }}
                                  className={`p-1 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer ${
                                    isSelf ? "opacity-30 cursor-not-allowed hover:text-slate-400" : "hover:bg-rose-55"
                                  }`}
                                  title={isSelf ? "Votre session" : "Révoquer"}
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* VISUAL INTERACTIVE ROLE MATRIX SECTION */}
                <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5 space-y-4">
                  <div className="flex gap-2 items-center">
                    <Shield className="size-5 text-indigo-600 shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold text-gray-950 uppercase tracking-wider">Matrice des Responsabilités & Habilitations</h4>
                      <p className="text-[10px] text-gray-400">Cartographie officielle des droits d'écriture par rôle administratif de la Mutuelle.</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-left border border-slate-200 rounded-lg overflow-hidden bg-white">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200 text-[9px] text-gray-400 font-bold uppercase tracking-wider">
                          <th className="py-2.5 px-3">Fonctionnalité / Module</th>
                          <th className="py-2.5 px-3 text-center">ADMIN</th>
                          <th className="py-2.5 px-3 text-center">PRÉSIDENT</th>
                          <th className="py-2.5 px-3 text-center">TRÉSORIER</th>
                          <th className="py-2.5 px-3 text-center">SECRÉTAIRE</th>
                          <th className="py-2.5 px-3 text-center">MEMBRE</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-gray-700">
                        <tr>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-gray-900 block">Registre des Adhérents</span>
                            <span className="text-[9px] text-gray-400 font-normal">Ajout, édition et radiation de membres</span>
                          </td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-md font-bold">Écritures</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-md">Lecture</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-md">Lecture</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-md font-bold">Écritures</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-slate-50 text-slate-400 text-[10px] px-2 py-0.5 rounded-md">Interdit</span></td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-gray-900 block">Campagnes de Cotisations</span>
                            <span className="text-[9px] text-gray-400 font-normal">Lancement d'appels généraux & saisie de paiements</span>
                          </td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-md font-bold">Écritures</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-md">Lecture</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-md font-bold">Écritures</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-slate-50 text-slate-400 text-[10px] px-2 py-0.5 rounded-md">Interdit</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-md">Fiche Propre</span></td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-gray-900 block">Registre du Crédit d'entraide</span>
                            <span className="text-[9px] text-gray-400 font-normal">Approbation finale et déboursement de prêts</span>
                          </td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-md font-bold">Écritures</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-emerald-50 text-purple-850 bg-purple-50 text-purple-700 text-[10px] px-2 py-0.5 rounded-md font-bold">Approbations</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-emerald-53 text-emerald-80 bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-md font-semibold">Décaissements</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-slate-50 text-slate-400 text-[10px] px-2 py-0.5 rounded-md">Interdit</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-md">Demander</span></td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-gray-900 block">Comptabilité Générale / Journal</span>
                            <span className="text-[9px] text-gray-400 font-normal">Passer des écritures comptables manuelles au Grand Livre</span>
                          </td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-md font-bold">Écritures</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-md">Lecture</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-md font-bold">Écritures</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-slate-50 text-slate-400 text-[10px] px-2 py-0.5 rounded-md">Interdit</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-slate-50 text-slate-400 text-[10px] px-2 py-0.5 rounded-md">Interdit</span></td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-gray-900 block">Assemblées & PV</span>
                            <span className="text-[9px] text-gray-400 font-normal">Démarrage séances, vote des résolutions, PV</span>
                          </td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-md font-bold">Écritures</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-md font-semibold">Gérer</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-md">Lecture</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-md font-bold">Écritures (Rédiger)</span></td>
                          <td className="py-2.5 px-3 text-center"><span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-md">Voter</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "SUPABASE" && (
              <div className="space-y-6">
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 select-none">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-gray-950 flex items-center gap-1.5">
                        <Database className="size-4 text-emerald-500" />
                        Connexion Supabase Database
                      </h3>
                      <p className="text-xs text-gray-400">
                        Synchronisez vos données d'association (Adhérents, Cotisations, Prêts, Assemblées, Comptabilité) en temps réel avec votre propre serveur cloud Supabase.
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={supabaseEnabled}
                          onChange={async (e) => {
                            const active = e.target.checked;
                            setSyncing(true);
                            setSyncError(null);
                            setSyncSuccess(null);
                            try {
                              const ok = await setSupabaseEnabled(active);
                              if (ok) {
                                setSyncSuccess(active ? "Connexion Supabase activée et synchronisée avec succès !" : "Connexion désactivée.");
                              } else {
                                setSyncError("Impossible de se connecter à la base de données Supabase. Veuillez vérifier vos clés ou exécuter le script SQL de création.");
                              }
                            } catch (err: any) {
                              setSyncError(err.message || "Erreur lors du changement de statut");
                            } finally {
                              setSyncing(false);
                            }
                          }}
                        />
                        <div className="w-11 h-6 bg-slate-250 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                        <span className="ml-2 text-xs font-bold text-gray-700">
                          {supabaseEnabled ? "Activé" : "Désactivé"}
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Status Pills */}
                  <div className="mt-4 flex flex-wrap items-center gap-3 pt-4 border-t border-slate-150">
                    <span className="text-xs font-semibold text-gray-600">Statut de la connexion :</span>
                    {supabaseStatus === "connected" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                        <span className="size-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        Connecté avec succès
                      </span>
                    )}
                    {supabaseStatus === "connecting" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-100">
                        <RefreshCw className="size-3 animate-spin" />
                        Synchronisation en cours...
                      </span>
                    )}
                    {supabaseStatus === "error" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-100">
                        <AlertCircle className="size-3.5" />
                        Erreur de connexion
                      </span>
                    )}
                    {supabaseStatus === "disconnected" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                        Déconnecté
                      </span>
                    )}
                  </div>

                  {supabaseError && (
                    <div className="mt-3 p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 font-semibold leading-relaxed">
                      <span className="font-bold block mb-1">Détail de l'erreur :</span>
                      {supabaseError}
                    </div>
                  )}
                </div>

                {/* Operations panel */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-slate-150 rounded-2xl p-5 space-y-3 bg-white select-none">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <Upload className="size-4 text-indigo-500" />
                        Exporter les données vers Supabase
                      </h4>
                      <p className="text-[11px] text-gray-400">
                        Écrase et remplace les tables distantes sur Supabase en téléversant toutes vos données locales actuelles (Utile pour l'initialisation).
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={supabaseStatus !== "connected" || syncing}
                      onClick={async () => {
                        if (!confirm("Voulez-vous écraser toutes les données sur votre serveur Supabase avec vos données locales actuelles ?")) return;
                        setSyncing(true);
                        setSyncError(null);
                        setSyncSuccess(null);
                        try {
                          const res = await triggerSupabaseUpload();
                          if (res.success) {
                            setSyncSuccess("Toutes vos données locales ont été exportées vers Supabase avec succès !");
                          } else {
                            setSyncError("Erreur lors de l'export : " + res.errors.join(", "));
                          }
                        } catch (err: any) {
                          setSyncError(err.message || "Erreur de téléversement");
                        } finally {
                          setSyncing(false);
                        }
                      }}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
                        supabaseStatus === "connected" && !syncing
                          ? "bg-slate-900 text-white hover:bg-slate-800"
                          : "bg-slate-100 text-slate-400 cursor-not-allowed"
                      }`}
                    >
                      {syncing ? <RefreshCw className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
                      Sauvegarder l'état local actuel
                    </button>
                  </div>

                  <div className="border border-slate-150 rounded-2xl p-5 space-y-3 bg-white select-none">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <Download className="size-4 text-emerald-500" />
                        Importer les données depuis Supabase
                      </h4>
                      <p className="text-[11px] text-gray-400">
                        Récupère et remplace vos données locales actuelles par celles stockées sur votre base de données distante Supabase.
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={supabaseStatus !== "connected" || syncing}
                      onClick={async () => {
                        if (!confirm("Voulez-vous écraser vos données locales actuelles avec les données présentes sur Supabase ?")) return;
                        setSyncing(true);
                        setSyncError(null);
                        setSyncSuccess(null);
                        try {
                          const res = await triggerSupabaseDownload();
                          if (res.success) {
                            setSyncSuccess("Données distantes importées localement avec succès !");
                          } else {
                            setSyncError("Erreur lors de l'importation : " + res.error);
                          }
                        } catch (err: any) {
                          setSyncError(err.message || "Erreur d'importation");
                        } finally {
                          setSyncing(false);
                        }
                      }}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
                        supabaseStatus === "connected" && !syncing
                          ? "bg-slate-950 text-white hover:bg-slate-800"
                          : "bg-slate-100 text-slate-400 cursor-not-allowed"
                      }`}
                    >
                      {syncing ? <RefreshCw className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
                      Charger et remplacer l'état local
                    </button>
                  </div>
                </div>

                {(syncError || syncSuccess) && (
                  <div className="p-4 rounded-xl border select-none">
                    {syncError && (
                      <div className="text-xs font-semibold text-rose-700 flex items-center gap-2">
                        <AlertCircle className="size-4 shrink-0" />
                        <span>{syncError}</span>
                      </div>
                    )}
                    {syncSuccess && (
                      <div className="text-xs font-bold text-emerald-700 flex items-center gap-2">
                        <Check className="size-4 shrink-0 bg-emerald-50 text-emerald-600 rounded-full" />
                        <span>{syncSuccess}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Instructions block */}
                <div className="space-y-3 pt-2 select-none">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Initialisation Obligatoire Supabase</h3>
                    <p className="text-[11px] text-gray-400">
                      Pour assurer le bon fonctionnement de la synchronisation, vous devez exécuter le script SQL ci-dessous dans votre éditeur de requêtes SQL Supabase (SQL Editor) afin de créer la structure exacte des tables.
                    </p>
                  </div>

                  <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 font-mono text-[10px] space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                      <span className="text-xs font-bold text-emerald-500">Script SQL de création des tables</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
                          setSyncSuccess("Script SQL copié dans le presse-papiers avec succès !");
                          setTimeout(() => setSyncSuccess(null), 3500);
                        }}
                        className="bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-300 font-bold px-3 py-1 rounded-md text-[10px] cursor-pointer transition-all"
                      >
                        Copier le script SQL
                      </button>
                    </div>
                    <pre className="max-h-72 overflow-y-auto whitespace-pre leading-relaxed scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900 pr-1 text-slate-300">
                      {SUPABASE_SQL_SCHEMA}
                    </pre>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom action bar */}
            {activeTab !== "USERS" && activeTab !== "SUPABASE" && (
              <div className="flex justify-between items-center border-t border-gray-50 pt-5 mt-6 select-none">
                <div className="text-[11px] text-gray-400 font-semibold">
                  {savedSuccess && (
                     <span className="text-emerald-600 flex items-center gap-1 font-bold animate-pulse">
                       <Check className="size-4" /> Changements enregistrés avec succès !
                     </span>
                  )}
                </div>
                
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Save className="size-4" /> Enregistrer les Paramètres
                </button>
              </div>
            )}

          </form>
        </div>

      </div>
    </div>
  );
};
