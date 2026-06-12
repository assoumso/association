/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useAppState } from "../data/StateContext";
import { Member } from "../types";
import { 
  Search, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  User, 
  CreditCard, 
  Coins, 
  HandCoins,
  History,
  X,
  FileText,
  TrendingUp,
  AlertTriangle,
  Plus,
  UserPlus,
  Upload,
  Trash2,
  Pencil,
  Eye
} from "lucide-react";

interface AdherentsProps {
  onSearch?: string;
}

export const Adherents: React.FC<AdherentsProps> = () => {
  const { members, updateMember, deleteMember, addMember, contributions, campaigns, loans, currency, currentUser } = useAppState();

  const isEditable = currentUser?.role === "ADMIN" || currentUser?.role === "SECRETAIRE";

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("TOUS");
  const [selectedStatus, setSelectedStatus] = useState<string>("TOUS");
  const [viewedMemberId, setViewedMemberId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Form edit states
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editCategory, setEditCategory] = useState<"ACTIF" | "SYMPATHISANT" | "HONNEUR">("ACTIF");
  const [editStatus, setEditStatus] = useState<"A_JOUR" | "EN_RETARD" | "SUSPENDU">("A_JOUR");
  const [editPhotoUrl, setEditPhotoUrl] = useState("");

  // Form create states
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newCategory, setNewCategory] = useState<"ACTIF" | "SYMPATHISANT" | "HONNEUR">("ACTIF");
  const [newPhotoUrl, setNewPhotoUrl] = useState("");

  const viewedMember = members.find((m) => m.id === viewedMemberId);

  // Filters
  const filteredMembers = members
    .filter((m) => {
      const matchesSearch = 
        `${m.firstName} ${m.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.matricule.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.phone.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = selectedCategory === "TOUS" || m.category === selectedCategory;
      const matchesStatus = selectedStatus === "TOUS" || m.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      const idA = parseInt(a.id.replace("mem_", ""), 10) || 0;
      const idB = parseInt(b.id.replace("mem_", ""), 10) || 0;
      return idB - idA;
    });

  const handleOpenDetail = (member: Member) => {
    setViewedMemberId(member.id);
    setIsEditing(false);
    setIsCreating(false);
    // Initialize form edits
    setEditFirstName(member.firstName);
    setEditLastName(member.lastName);
    setEditEmail(member.email);
    setEditPhone(member.phone);
    setEditAddress(member.address);
    setEditCategory(member.category);
    setEditStatus(member.status);
    setEditPhotoUrl(member.photoUrl || "");
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewedMember) return;

    const updated: Member = {
      ...viewedMember,
      firstName: editFirstName,
      lastName: editLastName,
      email: editEmail,
      phone: editPhone,
      address: editAddress,
      category: editCategory,
      status: editStatus,
      photoUrl: editPhotoUrl,
    };

    updateMember(updated);
    setIsEditing(false);
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    addMember({
      firstName: newFirstName,
      lastName: newLastName,
      email: newEmail,
      phone: newPhone,
      address: newAddress,
      category: newCategory,
      photoUrl: newPhotoUrl,
    });
    // Reset and close
    setNewFirstName("");
    setNewLastName("");
    setNewEmail("");
    setNewPhone("");
    setNewAddress("");
    setNewCategory("ACTIF");
    setNewPhotoUrl("");
    setIsCreating(false);
  };

  const handleDeleteMember = (memberId: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet adhérent définitivement ? Tous ses enregistrements (prêts, cotisations) seront également supprimés.")) {
      deleteMember(memberId);
      setViewedMemberId(null);
      setIsEditing(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, target: "new" | "edit") => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 800 * 1024) {
        alert("La photo est trop volumineuse. Veuillez en choisir une de moins de 800 Ko.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          if (target === "new") {
            setNewPhotoUrl(reader.result);
          } else {
            setEditPhotoUrl(reader.result);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat("fr-FR").format(amount) + " " + currency;
  };

  // Calculations for detail view
  const memberContributions = viewedMember 
    ? contributions.filter((c) => c.memberId === viewedMember.id) 
    : [];

  const memberLoans = viewedMember 
    ? loans.filter((l) => l.memberId === viewedMember.id) 
    : [];

  const totalPaidContributions = memberContributions.reduce((sum, c) => sum + Number(c.amountPaid), 0);

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
        <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Registre Général des Adhérents</h2>
            <p className="text-xs text-gray-400">Gérez les profils, consultez l'historique comptable et éditez les statuts des membres.</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher nom, n° matricule, télé..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-64 pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-sky-500 focus:outline-hidden transition-all text-gray-800"
              />
              <Search className="absolute left-3 top-2.5 size-4 text-gray-400" />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-sky-500 text-gray-700"
            >
              <option value="TOUS">Toutes Catégories</option>
              <option value="ACTIF">Membres Actifs</option>
              <option value="SYMPATHISANT">Sympathisants</option>
              <option value="HONNEUR">Membres d'Honneur</option>
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-sky-500 text-gray-700"
            >
              <option value="TOUS">Tous Statuts</option>
              <option value="A_JOUR">À Jour de Dues</option>
              <option value="EN_RETARD">En Retard</option>
              <option value="SUSPENDU">Banni / Suspendu</option>
            </select>

            {isEditable && (
              <button
                type="button"
                onClick={() => {
                  setViewedMemberId(null);
                  setIsCreating(true);
                }}
                className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs whitespace-nowrap"
              >
                <UserPlus className="size-4" />
                Nouveau Membre
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Members Main grid & Detail side-card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Members List Table (2 cols width) */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Identification / Matricule</th>
                  <th className="py-3 px-4">Coordonnées</th>
                  <th className="py-3 px-4 text-center">Catégorie</th>
                  <th className="py-3 px-4 text-center">Statut Cotisations</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredMembers.map((member) => (
                  <tr 
                    key={member.id} 
                    className={`hover:bg-slate-50/50 transition-colors ${
                      viewedMemberId === member.id ? "bg-sky-50/20" : ""
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {member.photoUrl ? (
                          <img src={member.photoUrl} className="size-9 rounded-full object-cover border border-gray-150 shrink-0" alt="Profile" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="size-9 rounded-full bg-slate-100 flex items-center justify-center text-gray-400 border border-slate-200 shrink-0">
                            <User className="size-4" />
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-gray-800">{member.firstName} {member.lastName}</div>
                          <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-sm mt-0.5 inline-block">
                            {member.matricule}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-gray-700 font-medium">{member.phone}</div>
                      <div className="text-gray-400 text-[10px] sm:max-w-44 truncate">{member.email}</div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        member.category === "ACTIF" 
                          ? "bg-sky-50 text-sky-700" 
                          : member.category === "HONNEUR"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-purple-100 text-purple-800"
                      }`}>
                        {member.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        member.status === "A_JOUR" 
                          ? "bg-emerald-50 text-emerald-700" 
                          : member.status === "EN_RETARD"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-gray-100 text-gray-600"
                      }`}>
                        {member.status === "A_JOUR" ? "À JOUR" : member.status === "EN_RETARD" ? "EN RETARD" : "SUSPENDU"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex justify-end items-center gap-1.5">
                        <button
                          onClick={() => handleOpenDetail(member)}
                          title="Consulter"
                          className="flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-850 bg-sky-50 hover:bg-sky-100 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer border border-sky-100"
                        >
                          <Eye className="size-3.5 shrink-0" />
                          <span className="hidden sm:inline">Consulter</span>
                        </button>
                        {isEditable && (
                          <>
                            <button
                              onClick={() => {
                                handleOpenDetail(member);
                                setIsEditing(true);
                              }}
                              title="Modifier"
                              className="flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-850 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer border border-amber-100"
                            >
                              <Pencil className="size-3.5 shrink-0" />
                              <span className="hidden sm:inline">Modifier</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteMember(member.id);
                              }}
                              title="Supprimer"
                              className="flex items-center gap-1 text-xs font-semibold text-rose-750 hover:text-rose-850 bg-rose-50 hover:bg-rose-105 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer border border-rose-100"
                            >
                              <Trash2 className="size-3.5 shrink-0" />
                              <span className="hidden sm:inline">Supprimer</span>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredMembers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-gray-400">
                      Aucun adhérent ne correspond aux filtres appliqués.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Member Detailed View Panel (1 col width) */}
        <div>
          {viewedMember ? (
            <div className="bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden sticky top-6 animate-fade-in animate-duration-300">
              {/* Header card banner */}
              <div className="bg-gray-950 p-5 text-white relative">
                <button
                  onClick={() => setViewedMemberId(null)}
                  className="absolute right-4 top-4 hover:bg-white/10 p-1.5 rounded-full text-white/50 hover:text-white transition-all cursor-pointer"
                >
                  <X className="size-4" />
                </button>
                <div className="flex items-center gap-3">
                  {viewedMember.photoUrl ? (
                    <img 
                      src={viewedMember.photoUrl} 
                      className="size-10 rounded-full object-cover border border-white/20 shadow-xs shrink-0" 
                      alt="Avatar" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="size-10 rounded-full bg-white/10 flex items-center justify-center border border-white/10 font-bold shrink-0">
                      <User className="size-5 text-sky-400" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-sm leading-tight">{viewedMember.firstName} {viewedMember.lastName}</h3>
                    <span className="text-[10px] font-mono text-white/50 leading-none mt-1 inline-block">{viewedMember.matricule}</span>
                  </div>
                </div>
              </div>

              {/* Collapsible edit vs read states */}
              {!isEditing ? (
                // Read Member Panel
                <div className="p-5 space-y-5 text-xs text-gray-700">
                  <div className="flex justify-between items-center pb-2.5 border-b border-gray-100">
                    <span className="text-[10px] uppercase font-bold text-gray-400">Dossier de l'adhérent</span>
                    {isEditable ? (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="text-[11px] font-semibold text-sky-600 hover:text-sky-700 cursor-pointer"
                      >
                        Éditer
                      </button>
                    ) : (
                      <span className="text-[10px] text-gray-400 font-semibold px-2 py-0.5 bg-slate-105 bg-slate-100 border border-slate-200/60 rounded-md">
                        🔒 Lecture seule
                      </span>
                    )}
                  </div>

                  <div className="space-y-3.5">
                    <div className="flex gap-2 items-start">
                      <Mail className="size-4 text-gray-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-[10px] text-gray-400 font-medium">Adresse email</div>
                        <p className="font-semibold text-gray-800 break-all">{viewedMember.email}</p>
                      </div>
                    </div>

                    <div className="flex gap-2 items-start">
                      <Phone className="size-4 text-gray-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-[10px] text-gray-400 font-medium">Téléphone mobile</div>
                        <p className="font-semibold text-gray-800">{viewedMember.phone}</p>
                      </div>
                    </div>

                    <div className="flex gap-2 items-start">
                      <MapPin className="size-4 text-gray-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-[10px] text-gray-400 font-medium">Adresse postale</div>
                        <p className="font-semibold text-gray-800">{viewedMember.address}</p>
                      </div>
                    </div>

                    <div className="flex gap-2 items-start">
                      <Calendar className="size-4 text-gray-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-[10px] text-gray-400 font-medium">Date d'intégration</div>
                        <p className="font-semibold text-gray-800">{viewedMember.joinDate}</p>
                      </div>
                    </div>
                  </div>

                  {/* Financial Metrics Summary for this specific Member */}
                  <div className="bg-gray-50 rounded-xl p-4 space-y-3 border border-slate-100">
                    <h4 className="font-bold text-gray-800 text-[11px] uppercase tracking-wider flex items-center gap-1.5 mb-1">
                      <TrendingUp className="size-3.5 text-sky-500" />
                      Situation Financière
                    </h4>
                    
                    <div className="flex justify-between">
                      <span className="text-gray-500">Collecté cotisations:</span>
                      <strong className="font-bold text-gray-950">{formatMoney(totalPaidContributions)}</strong>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-500">Encours d'emprunt:</span>
                      <strong className="font-semibold text-gray-950">
                        {formatMoney(
                          memberLoans
                            .filter((l) => l.status === "EN_COURS")
                            .reduce((sum, l) => {
                              const paid = l.repayments.reduce((p, r) => p + Number(r.amountPaid), 0);
                              const due = l.repayments.reduce((d, r) => d + Number(r.amountDue), 0);
                              return sum + (due - paid);
                            }, 0)
                        )}
                      </strong>
                    </div>
                  </div>

                  {/* Documents & Badges Quick-link callout */}
                  <div className="bg-sky-50/60 rounded-xl p-3 border border-sky-100/55 flex items-center justify-between text-[11px] gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-sky-900">
                      <CreditCard className="size-4 shrink-0 text-sky-600" />
                      <span>Carte d'Adhérent & Documents</span>
                    </div>
                    <span className="text-[9px] text-sky-700 bg-sky-100 px-2 py-0.5 rounded-md font-bold shrink-0">
                      Onglet Rapports
                    </span>
                  </div>

                  {/* Sub-lists: Contributions & Loans */}
                  <div className="space-y-4 pt-3 border-t border-gray-100">
                    <div>
                      <h4 className="font-bold text-gray-800 text-[11px] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                        <Coins className="size-3.5 text-amber-500" />
                        Hist. des Cotisations ({memberContributions.length})
                      </h4>
                      <div className="max-h-[140px] overflow-y-auto space-y-2 pr-1">
                        {memberContributions.map((cont) => {
                          const campaign = campaigns.find((c) => c.id === cont.campaignId);
                          return (
                            <div key={cont.id} className="flex justify-between items-center bg-gray-50/50 p-2 rounded-lg text-[11px]">
                              <span className="text-gray-700 truncate max-w-[124px]" title={campaign?.title || "Cotisation"}>
                                {campaign?.title || "Cotisation"}
                              </span>
                              <div className="text-right shrink-0">
                                <span className={`font-semibold ${cont.status === "PAYE" ? "text-emerald-600" : "text-rose-600"}`}>
                                  {formatMoney(cont.amountPaid)}
                                </span>
                                <span className="text-[9px] text-gray-400 block mt-0.5">
                                  {cont.status === "PAYE" ? "Réglé" : cont.status === "PARTIEL" ? "Incomplet" : "Échu"}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-bold text-gray-800 text-[11px] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                        <HandCoins className="size-3.5 text-indigo-500" />
                        Prêts et Crédits d'Entraide ({memberLoans.length})
                      </h4>
                      <div className="max-h-[140px] overflow-y-auto space-y-2 pr-1">
                        {memberLoans.map((loan) => (
                          <div key={loan.id} className="bg-gray-50/50 p-2.5 rounded-lg text-[11px]">
                            <div className="flex justify-between items-start">
                              <span className="font-medium text-gray-700 truncate max-w-[140px]" title={loan.purpose}>
                                {loan.purpose}
                              </span>
                              <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded-sm ${
                                loan.status === "EN_COURS" ? "bg-indigo-50 text-indigo-700" :
                                loan.status === "SOLDE" ? "bg-emerald-50 text-emerald-700" :
                                loan.status === "EN_ATTENTE" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"
                              }`}>
                                {loan.status === "EN_COURS" ? "EN COURS" : loan.status === "SOLDE" ? "SOLDÉ" : loan.status === "EN_ATTENTE" ? "ATTENTE" : "REJETÉ"}
                              </span>
                            </div>
                            <div className="flex justify-between text-[10px] text-gray-400 mt-2">
                              <span>Prêt initial: {formatMoney(loan.amount)}</span>
                              <span>Taux: {loan.rate}% ({loan.durationMonths}m)</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {isEditable && (
                    <div className="pt-4 border-t border-gray-100 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="flex-1 py-2.5 px-3 bg-amber-55/40 hover:bg-amber-100 text-amber-800 hover:text-amber-900 font-bold border border-amber-200/60 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                      >
                        <Pencil className="size-3.5 text-amber-600 shrink-0" />
                        Modifier ce membre
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMember(viewedMember.id)}
                        className="flex-1 py-2.5 px-3 bg-rose-55/40 hover:bg-rose-100 text-rose-800 hover:text-rose-900 font-bold border border-rose-200/65 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                      >
                        <Trash2 className="size-3.5 text-rose-600 shrink-0" />
                        Supprimer ce membre
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                // Edit Member Form Panel
                <form onSubmit={handleSaveEdit} className="p-5 space-y-4 text-xs">
                  <h4 className="font-bold text-gray-800 text-xs pb-2 border-b border-gray-100 uppercase">Mettre à jour le profil</h4>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-gray-400 text-[10px] uppercase font-bold">Prénom</label>
                      <input
                        type="text"
                        required
                        value={editFirstName}
                        onChange={(e) => setEditFirstName(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs focus:ring-1 focus:ring-sky-500 focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="text-gray-400 text-[10px] uppercase font-bold">Nom</label>
                      <input
                        type="text"
                        required
                        value={editLastName}
                        onChange={(e) => setEditLastName(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs focus:ring-1 focus:ring-sky-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-gray-400 text-[10px] uppercase font-bold">Email</label>
                    <input
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs focus:ring-1 focus:ring-sky-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-gray-400 text-[10px] uppercase font-bold">Téléphone</label>
                    <input
                      type="text"
                      required
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs focus:ring-1 focus:ring-sky-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-gray-400 text-[10px] uppercase font-bold">Adresse</label>
                    <input
                      type="text"
                      required
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs focus:ring-1 focus:ring-sky-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-gray-400 text-[10px] uppercase font-bold flex items-center gap-1">
                      <Upload className="size-3 text-gray-400" /> Photo de profil (Optionnel)
                    </label>
                    <div className="flex items-center gap-3 mt-1">
                      {editPhotoUrl ? (
                        <div className="relative size-12 rounded-full overflow-hidden border border-gray-200 shrink-0">
                          <img src={editPhotoUrl} className="w-full h-full object-cover" alt="Prévisualisation" />
                          <button
                            type="button"
                            onClick={() => setEditPhotoUrl("")}
                            className="absolute inset-0 bg-black/65 flex items-center justify-center text-white text-[9px] opacity-0 hover:opacity-100 transition-opacity font-bold cursor-pointer"
                          >
                            Retirer
                          </button>
                        </div>
                      ) : (
                        <div className="size-12 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 shrink-0">
                          <User className="size-5" />
                        </div>
                      )}
                      <label className="flex-1 border border-dashed border-gray-200 hover:border-sky-400 rounded-lg p-2 text-center cursor-pointer hover:bg-sky-50/20 transition-all select-none">
                        <span className="text-[10px] text-sky-600 font-bold block">Choisir une photo...</span>
                        <span className="text-[8px] text-gray-400 block mt-0.5">Image JPEG, PNG (Max 800Ko)</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, "edit")}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-gray-400 text-[10px] uppercase font-bold">Catégorie</label>
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value as any)}
                        className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs text-gray-700"
                      >
                        <option value="ACTIF">ACTIF</option>
                        <option value="SYMPATHISANT">SYMPATHISANT</option>
                        <option value="HONNEUR">HONNEUR</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-gray-400 text-[10px] uppercase font-bold">Statut</label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as any)}
                        className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs text-gray-700"
                      >
                        <option value="A_JOUR">À JOUR</option>
                        <option value="EN_RETARD">EN RETARD</option>
                        <option value="SUSPENDU">SUSPENDU</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="w-1/2 p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-colors cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="w-1/2 p-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold transition-colors cursor-pointer"
                    >
                      Enregistrer
                    </button>
                  </div>

                  {isEditable && (
                    <div className="pt-3 border-t border-gray-100 mt-2">
                      <button
                        type="button"
                        onClick={() => handleDeleteMember(viewedMember.id)}
                        className="w-full p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-rose-200/50"
                      >
                        <Trash2 className="size-3.5" />
                        Supprimer l'adhérent définitivement
                      </button>
                    </div>
                  )}
                </form>
              )}
            </div>
          ) : isCreating ? (
            <div className="bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden sticky top-6 animate-fade-in animate-duration-300">
              <div className="bg-sky-600 p-5 text-white relative">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="absolute right-4 top-4 hover:bg-white/10 p-1.5 rounded-full text-white/70 hover:text-white transition-all cursor-pointer"
                >
                  <X className="size-4" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-full bg-white/20 flex items-center justify-center border border-white/10 font-bold shrink-0">
                    <UserPlus className="size-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm leading-tight">Nouvel Adhérent</h3>
                    <p className="text-[10px] text-white/70 leading-none mt-1">Saisissez les coordonnées de l'adhérent</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleCreateMember} className="p-5 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-gray-400 text-[10px] uppercase font-bold">Prénom</label>
                    <input
                      type="text"
                      required
                      placeholder="Prénom"
                      value={newFirstName}
                      onChange={(e) => setNewFirstName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs focus:ring-1 focus:ring-sky-500 focus:outline-hidden text-gray-800 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 text-[10px] uppercase font-bold">Nom</label>
                    <input
                      type="text"
                      required
                      placeholder="Nom de famille"
                      value={newLastName}
                      onChange={(e) => setNewLastName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs focus:ring-1 focus:ring-sky-500 focus:outline-hidden text-gray-800 font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 text-[10px] uppercase font-bold">Email</label>
                  <input
                    type="email"
                    required
                    placeholder="exemple@email.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs focus:ring-1 focus:ring-sky-500 focus:outline-hidden text-gray-800 font-semibold"
                  />
                </div>

                <div>
                  <label className="text-gray-400 text-[10px] uppercase font-bold">Téléphone</label>
                  <input
                    type="text"
                    required
                    placeholder="+221 77 000 00 00"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs focus:ring-1 focus:ring-sky-500 focus:outline-hidden text-gray-800 font-semibold"
                  />
                </div>

                <div>
                  <label className="text-gray-400 text-[10px] uppercase font-bold">Adresse</label>
                  <input
                    type="text"
                    required
                    placeholder="Dakar, Sénégal"
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs focus:ring-1 focus:ring-sky-500 focus:outline-hidden text-gray-800 font-semibold"
                  />
                </div>

                <div>
                  <label className="text-gray-400 text-[10px] uppercase font-bold flex items-center gap-1">
                    <Upload className="size-3 text-gray-400" /> Photo de profil (Optionnel)
                  </label>
                  <div className="flex items-center gap-3 mt-1">
                    {newPhotoUrl ? (
                      <div className="relative size-12 rounded-full overflow-hidden border border-gray-200 shrink-0">
                        <img src={newPhotoUrl} className="w-full h-full object-cover" alt="Prévisualisation" />
                        <button
                          type="button"
                          onClick={() => setNewPhotoUrl("")}
                          className="absolute inset-0 bg-black/65 flex items-center justify-center text-white text-[9px] opacity-0 hover:opacity-100 transition-opacity font-bold cursor-pointer"
                        >
                          Retirer
                        </button>
                      </div>
                    ) : (
                      <div className="size-12 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 shrink-0">
                        <User className="size-5" />
                      </div>
                    )}
                    <label className="flex-1 border border-dashed border-gray-200 hover:border-sky-400 rounded-lg p-2 text-center cursor-pointer hover:bg-sky-50/20 transition-all select-none">
                      <span className="text-[10px] text-sky-600 font-bold block">Choisir une photo...</span>
                      <span className="text-[8px] text-gray-400 block mt-0.5">Image JPEG, PNG (Max 800Ko)</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, "new")}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 text-[10px] uppercase font-bold">Catégorie</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg mt-1 text-xs text-gray-700 font-semibold"
                  >
                    <option value="ACTIF">ACTIF</option>
                    <option value="SYMPATHISANT">SYMPATHISANT</option>
                    <option value="HONNEUR">HONNEUR</option>
                  </select>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreating(false)}
                    className="w-1/2 p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-bold transition-colors cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 p-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-bold transition-colors cursor-pointer"
                  >
                    Créer l'Adhérent
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-gray-50/50 border border-dashed border-gray-200 rounded-2xl p-8 text-center h-[400px] flex flex-col justify-center items-center text-gray-400 sticky top-6">
              <User className="size-12 text-gray-300 stroke-1 mb-3" />
              <h3 className="font-bold text-gray-700 text-xs">Fiche Adhérent</h3>
              <p className="text-[11px] text-gray-400 max-w-[200px] mx-auto mt-1 mb-5">
                Sélectionnez un membre dans le registre pour afficher son dossier complet ou créez-en un nouveau.
              </p>
              {isEditable && (
                <button
                  type="button"
                  onClick={() => {
                    setViewedMemberId(null);
                    setIsCreating(true);
                  }}
                  className="bg-white hover:bg-gray-55 border border-gray-300 text-sky-600 hover:text-sky-700 hover:border-gray-400 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="size-4" />
                  Nouveau Membre
                </button>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
