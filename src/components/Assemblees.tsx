/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useAppState } from "../data/StateContext";
import { Assembly, Resolution } from "../types";
import { 
  Vote, 
  Calendar, 
  MapPin, 
  Users, 
  CheckSquare, 
  Plus, 
  ChevronRight, 
  ThumbsUp, 
  ThumbsDown, 
  Minus,
  FileText,
  Save,
  Printer
} from "lucide-react";

export const Assemblees: React.FC = () => {
  const { 
    assemblies, 
    members, 
    updateAssembly, 
    voteResolution,
    currentUser
  } = useAppState();

  const canManageAssembly = currentUser?.role === "ADMIN" || currentUser?.role === "PRESIDENT" || currentUser?.role === "SECRETAIRE";

  const [selectedAssemblyId, setSelectedAssemblyId] = useState<string | null>(
    assemblies.length > 0 ? assemblies[0].id : null
  );

  const [newPvText, setNewPvText] = useState("");
  const [activeTab, setActiveTab] = useState<"VOTES" | "PRESENCE" | "PV">("VOTES");

  const selectedAssembly = assemblies.find((a) => a.id === selectedAssemblyId);

  const formatQuorum = (ass: Assembly) => {
    const total = members.length;
    const present = ass.attendees.length;
    const percent = total > 0 ? Math.round((present / total) * 100) : 0;
    return {
      present,
      total,
      percent,
      isQuorumReached: percent >= 50
    };
  };

  const handleToggleAttendee = (memberId: string) => {
    if (!selectedAssembly) return;

    const isPresent = selectedAssembly.attendees.includes(memberId);
    const updatedAttendees = isPresent
      ? selectedAssembly.attendees.filter((id) => id !== memberId)
      : [...selectedAssembly.attendees, memberId];

    const updated: Assembly = {
      ...selectedAssembly,
      attendees: updatedAttendees,
    };

    updateAssembly(updated);
  };

  const handleSaveMinutes = () => {
    if (!selectedAssembly) return;

    const updated: Assembly = {
      ...selectedAssembly,
      minutes: newPvText,
    };

    updateAssembly(updated);
    alert("Procès Verbal sauvegardé avec succès!");
  };

  const handleCreateResolution = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedAssembly) return;

    const fd = new FormData(e.currentTarget);
    const title = fd.get("title")?.toString() || "";
    const description = fd.get("description")?.toString() || "";

    if (!title) return;

    const newRes: Resolution = {
      id: `res_${Date.now()}`,
      title,
      description,
      result: "EN_VOTE",
      votesFor: 0,
      votesAgainst: 0,
      votesAbstain: 0,
    };

    const updated: Assembly = {
      ...selectedAssembly,
      resolutions: [...selectedAssembly.resolutions, newRes],
    };

    updateAssembly(updated);
    e.currentTarget.reset();
  };

  const handleTriggerMeetingStatus = (status: "PREVUE" | "EN_COURS" | "TERMINEE") => {
    if (!selectedAssembly) return;
    
    const updated: Assembly = {
      ...selectedAssembly,
      status,
    };

    updateAssembly(updated);
    if (status === "TERMINEE" && !newPvText) {
      setNewPvText(selectedAssembly.minutes || "");
    }
  };

  const handlePrintPV = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Assemblies directory & Metadata */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Registre des Délibérations</h3>
            <p className="text-xs text-gray-400">Suivez les séances d'assemblée générale et l'ordre du jour.</p>
          </div>

          <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
            {assemblies.map((ass) => {
              const quorum = formatQuorum(ass);
              return (
                <button
                  key={ass.id}
                  onClick={() => {
                    setSelectedAssemblyId(ass.id);
                    setNewPvText(ass.minutes || "");
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex flex-col gap-1.5 cursor-pointer ${
                    selectedAssemblyId === ass.id
                      ? "border-sky-500 bg-sky-50/20"
                      : "border-gray-100 bg-gray-50/50 hover:bg-gray-100"
                  }`}
                >
                  <div className="flex justify-between items-start w-full">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-sm shrink-0 ${
                      ass.status === "TERMINEE" ? "bg-emerald-50 text-emerald-700" :
                      ass.status === "EN_COURS" ? "bg-amber-50 text-amber-700" : "bg-sky-50 text-sky-700"
                    }`}>
                      {ass.status}
                    </span>
                    <span className="text-[10px] text-gray-400 font-semibold">{ass.date}</span>
                  </div>

                  <h4 className="font-bold text-xs text-gray-900 truncate mt-1 w-full" title={ass.title}>
                    {ass.title}
                  </h4>

                  <div className="flex justify-between items-center text-[10px] text-gray-400 mt-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3 text-slate-400 shrink-0" /> {ass.location}
                    </span>
                    <span className="font-semibold text-slate-600 bg-slate-100 px-1 py-0.5 rounded-xs">
                      {quorum.percent}% Quorum
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Columns: Focus Assembly Workspace (Quorum, agendas, Resolutions Votes & PV drafting) */}
        <div className="lg:col-span-2">
          {selectedAssembly ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden p-5 space-y-5 animate-fade-in">
              
              {/* Meeting Status & Meta banner */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-gray-100 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md uppercase">
                      AG {selectedAssembly.type}
                    </span>
                    <span className="text-gray-400 text-xs font-semibold">{selectedAssembly.date}</span>
                  </div>
                  <h2 className="text-md font-bold text-gray-900 mt-2">{selectedAssembly.title}</h2>
                  <p className="text-[11px] text-gray-400 font-medium mt-1 leading-none">Lieu : {selectedAssembly.location}</p>
                </div>

                {/* Instant Actions status transitions */}
                <div className="flex gap-1.5 select-none text-[11px]">
                  {selectedAssembly.status === "PREVUE" && (
                    canManageAssembly ? (
                      <button
                        onClick={() => handleTriggerMeetingStatus("EN_COURS")}
                        className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-3 py-2 rounded-xl transition-colors cursor-pointer"
                      >
                        Démarrer la Séance
                      </button>
                    ) : (
                      <span className="bg-slate-50 text-slate-500 font-bold px-3 py-2 rounded-xl text-xs border border-gray-100 flex items-center gap-1">
                        🔒 SÉANCE PRÉVUE
                      </span>
                    )
                  )}
                  {selectedAssembly.status === "EN_COURS" && (
                    canManageAssembly ? (
                      <button
                        onClick={() => handleTriggerMeetingStatus("TERMINEE")}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-2 rounded-xl transition-colors cursor-pointer"
                      >
                        Clôturer & Rédiger PV
                      </button>
                    ) : (
                      <span className="bg-amber-50 text-amber-700 font-bold px-3 py-2 rounded-xl text-xs border border-amber-100 flex items-center gap-1">
                        ⏳ EN COURS (Débats)
                      </span>
                    )
                  )}
                  {selectedAssembly.status === "TERMINEE" && (
                    <span className="bg-emerald-50 text-emerald-700 font-bold px-3 py-2 rounded-xl text-xs border border-emerald-100 flex items-center gap-1">
                      ✓ SÉANCE TERMINEE
                    </span>
                  )}
                </div>
              </div>

              {/* Sub tabs inside Assembly Workspace */}
              <div className="flex border-b border-gray-100 p-1 bg-gray-50 rounded-xl max-w-sm">
                <button
                  onClick={() => setActiveTab("VOTES")}
                  className={`w-1/3 text-center py-2 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                    activeTab === "VOTES" ? "bg-white text-slate-900 shadow-xs" : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  Vote Résol.
                </button>
                <button
                  onClick={() => setActiveTab("PRESENCE")}
                  className={`w-1/3 text-center py-2 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                    activeTab === "PRESENCE" ? "bg-white text-slate-900 shadow-xs" : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  Présences (Quorum)
                </button>
                <button
                  onClick={() => {
                    setActiveTab("PV");
                    if (!newPvText) setNewPvText(selectedAssembly.minutes || "");
                  }}
                  className={`w-1/3 text-center py-2 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                    activeTab === "PV" ? "bg-white text-slate-900 shadow-xs" : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  Rédiger le PV
                </button>
              </div>

              {/* TAB CONTENT: RESOLUTION VOTING COUNTER PANEL */}
              {activeTab === "VOTES" && (
                <div className="space-y-4">
                  {/* Resolution lists */}
                  <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                    {selectedAssembly.resolutions.map((res) => {
                      const totalVotes = res.votesFor + res.votesAgainst + res.votesAbstain;
                      return (
                        <div key={res.id} className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-xs space-y-3.5">
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <h4 className="font-bold text-gray-900">{res.title}</h4>
                              <p className="text-gray-400 text-[10px] mt-1">{res.description}</p>
                            </div>
                            <span className={`px-2 py-0.5 text-[9px] font-bold rounded-sm ${
                              res.result === "ADOPTEE" ? "bg-emerald-50 text-emerald-700" :
                              res.result === "REJETEE" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"
                            }`}>
                              {res.result === "ADOPTEE" ? "ADOPTÉE" : res.result === "REJETEE" ? "REJETÉE" : "DÉLIBÉRATION EN COURS"}
                            </span>
                          </div>

                          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-t border-slate-200/50 pt-3">
                            {/* Visual Vote Meters */}
                            <div className="flex gap-4 text-[11px] text-gray-500 font-semibold select-none">
                              <span className="flex items-center gap-1.5"><ThumbsUp className="size-3.5 text-emerald-500" /> Pour : <strong className="text-emerald-600 font-bold">{res.votesFor}</strong></span>
                              <span className="flex items-center gap-1.5"><ThumbsDown className="size-3.5 text-rose-500" /> Contre : <strong className="text-rose-600 font-bold">{res.votesAgainst}</strong></span>
                              <span className="flex items-center gap-1.5">Abst.: <strong className="text-gray-700 font-bold">{res.votesAbstain}</strong></span>
                            </div>

                            {/* Actions buttons */}
                            {selectedAssembly.status === "EN_COURS" && (
                              <div className="flex gap-1">
                                <button
                                  onClick={() => voteResolution(selectedAssembly.id, res.id, "FOR")}
                                  className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-lg cursor-pointer"
                                  title="Voter Pour"
                                >
                                  + Pour
                                </button>
                                <button
                                  onClick={() => voteResolution(selectedAssembly.id, res.id, "AGAINST")}
                                  className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg cursor-pointer"
                                  title="Voter Contre"
                                >
                                  + Contre
                                </button>
                                <button
                                  onClick={() => voteResolution(selectedAssembly.id, res.id, "ABSTAIN")}
                                  className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg cursor-pointer"
                                  title="Voter Abstention"
                                >
                                  + Abst.
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {selectedAssembly.resolutions.length === 0 && (
                      <div className="text-center py-6 text-gray-400">
                        Aucune résolution constitutionnelle programmée pour cette séance.
                      </div>
                    )}
                  </div>

                  {/* Add Resolution in context */}
                  {selectedAssembly.status === "EN_COURS" && (
                    canManageAssembly ? (
                      <form onSubmit={handleCreateResolution} className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-xs space-y-3 mt-4">
                        <h4 className="font-semibold text-slate-800 uppercase text-[10px]">Déposer un amendement / projet de vote</h4>
                        <input
                          type="text"
                          name="title"
                          required
                          placeholder="Objet de la résolution, ex: Taux Prêts..."
                          className="w-full bg-white border border-gray-200 p-2 rounded-lg focus:outline-hidden"
                        />
                        <input
                          type="text"
                          name="description"
                          placeholder="Court texte de loi ou directive proposée..."
                          className="w-full bg-white border border-gray-200 p-2 rounded-lg focus:outline-hidden"
                        />
                        <button
                          type="submit"
                          className="bg-sky-600 hover:bg-sky-700 text-white px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer"
                        >
                          Enregistrer au scrutin
                        </button>
                      </form>
                    ) : (
                      <div className="bg-slate-50 border border-slate-100 text-gray-400 p-3.5 rounded-xl text-[11px] mt-4 font-medium">
                        🔒 Seuls les membres habilités du bureau (Secrétaire, Président) peuvent soumettre de nouveaux amendements constitutionnels à l'Assemblée.
                      </div>
                    )
                  )}
                </div>
              )}

              {/* TAB CONTENT: PRESENCE LIST & AUTOMATED QUORUM RADIAL */}
              {activeTab === "PRESENCE" && (
                <div className="space-y-4">
                  {/* Quorum banner alert */}
                  {(() => {
                    const q = formatQuorum(selectedAssembly);
                    return (
                      <div className={`p-4 rounded-xl border flex items-center justify-between gap-4 text-xs ${
                        q.isQuorumReached 
                          ? "bg-emerald-50 border-emerald-100 text-emerald-800" 
                          : "bg-rose-50 border-rose-100 text-rose-800"
                      }`}>
                        <div>
                          <h4 className="font-bold">Contrôle du Quorum Constitutif</h4>
                          <p className="mt-0.5 font-medium">
                            {q.present} présents sur un effectif de {q.total} membres ({q.percent}%).
                          </p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-md text-xs font-bold shrink-0 ${
                          q.isQuorumReached ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                        }`}>
                          {q.isQuorumReached ? "QUORUM ATTEINT" : "QUORUM NON ATTEINT (<50%)"}
                        </span>
                      </div>
                    );
                  })()}

                  {/* Attendee checklist selector */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-xs text-gray-800 uppercase tracking-widest text-[10px]">Contrôle d'Émersion des Présents</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
                      {members.map((m) => {
                        const isPresent = selectedAssembly.attendees.includes(m.id);
                        return (
                          <label
                            key={m.id}
                            className={`flex items-center gap-3 p-2.5 rounded-lg border text-xs cursor-pointer select-none transition-all ${
                              isPresent 
                                ? "border-sky-500 bg-sky-50/20 font-semibold text-slate-900" 
                                : "border-gray-100 bg-gray-50/50 hover:bg-gray-100/50 text-gray-600"
                            }`}
                          >
                            <input
                              type="checkbox"
                              disabled={selectedAssembly.status !== "EN_COURS" || !canManageAssembly}
                              checked={isPresent}
                              onChange={() => handleToggleAttendee(m.id)}
                              className="accent-sky-600 cursor-pointer"
                            />
                            <div className="min-w-0">
                              <p className="truncate">{m.firstName} {m.lastName}</p>
                              <span className="text-[9px] text-gray-400 font-mono italic">{m.matricule}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB CONTENT: PROCES-VERBAL TEXT PROCESSOR */}
              {activeTab === "PV" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-sky-50 border border-sky-100/30 p-3.5 rounded-xl text-xs text-sky-800 font-medium">
                    <span className="flex items-center gap-1.5">
                      <FileText className="size-4 shrink-0 text-sky-600" />
                      Rédiger le Procès-Verbal officiel de délibération.
                    </span>
                    <button
                      onClick={handlePrintPV}
                      className="text-xs font-semibold hover:text-sky-950 flex items-center gap-1 cursor-pointer bg-white px-2 py-1.5 rounded-md border border-sky-200"
                    >
                      <Printer className="size-3.5" /> PDF / Imprimer
                    </button>
                  </div>

                  <textarea
                    rows={8}
                    value={newPvText}
                    onChange={(e) => setNewPvText(e.target.value)}
                    readOnly={!canManageAssembly}
                    placeholder={canManageAssembly ? "Commencez à saisir les délibérations, les décisions importantes adoptées lors du scrutin et les remarques du bureau..." : "Le procès-verbal n'a pas encore été rédigé par le Secrétaire pour cette séance d'assemblée."}
                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs font-mono text-gray-800 focus:outline-hidden"
                  />

                  {canManageAssembly && (
                    <div className="flex justify-end pr-1">
                      <button
                        onClick={handleSaveMinutes}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="size-4" /> Sauvegarder PV
                      </button>
                    </div>
                  )}
                </div>
              )}

            </div>
          ) : (
            <div className="bg-gray-50/50 border border-dashed border-gray-200 rounded-2xl p-8 text-center h-[400px] flex flex-col justify-center items-center text-gray-400">
              <Vote className="size-12 text-gray-300 stroke-1 mb-3" />
              <h3 className="font-bold text-gray-700 text-xs">Atelier de Délibération</h3>
              <p className="text-[11px] text-gray-400 max-w-[200px] mx-auto mt-1">
                Sélectionnez une assemblée générale dans le registre de gauche pour démarrer le scrutin ou rédiger le PV officiel.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
