/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useAppState } from "../data/StateContext";
import { Member, ContributionCampaign, Loan } from "../types";
import { 
  Bell, 
  Send, 
  Copy, 
  Check, 
  Mail, 
  MessageSquare, 
  Printer, 
  FileText, 
  Users, 
  ShieldAlert, 
  TrendingUp,
  Inbox,
  AlertTriangle,
  Receipt
} from "lucide-react";

export const AlertsAndReports: React.FC = () => {
  const { 
    members, 
    campaigns, 
    contributions, 
    loans, 
    currency,
    settings
  } = useAppState();

  const [selectedNoticeMember, setSelectedNoticeMember] = useState<Member | null>(null);
  const [activeChannel, setActiveChannel] = useState<"EMAIL" | "WHATSAPP" | "SMS">("EMAIL");
  const [copied, setCopied] = useState(false);
  const [invoiceMemberId, setInvoiceMemberId] = useState<string>(members.length > 0 ? members[0].id : "");

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat("fr-FR").format(amount) + " " + currency;
  };

  // 1. Gather overdue accounts
  const overdueContributionsList = contributions
    .filter((c) => c.status === "NON_PAYE" || c.status === "PARTIEL")
    .map((c) => {
      const member = members.find((m) => m.id === c.memberId);
      const campaign = campaigns.find((camp) => camp.id === c.campaignId);
      return {
        member,
        campaign,
        contributionId: c.id,
        amountDue: campaign ? campaign.amount - c.amountPaid : 0,
        dueDate: campaign ? campaign.dueDate : ""
      };
    })
    .filter((item) => item.member && item.campaign);

  const overdueLoansList = loans
    .filter((l) => l.status === "EN_COURS")
    .flatMap((l) => {
      const member = members.find((m) => m.id === l.memberId);
      return l.repayments
        .filter((r) => r.status === "RETARD" || (r.status === "NON_PAYE" && new Date(r.dueDate) < new Date()))
        .map((r) => ({
          member,
          loan: l,
          repaymentId: r.id,
          amountDue: r.amountDue - r.amountPaid,
          dueDate: r.dueDate
        }));
    })
    .filter((item) => item.member);

  const handleCopyNotice = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Generate warning communications
  const generateNoticeMessages = (m: Member) => {
    const memContrDues = overdueContributionsList.filter((item) => item.member?.id === m.id);
    const memLoanDues = overdueLoansList.filter((item) => item.member?.id === m.id);

    const totalDuesAmount = memContrDues.reduce((s, i) => s + i.amountDue, 0) + 
      memLoanDues.reduce((s, i) => s + i.amountDue, 0);

    const detailsStr = [
      ...memContrDues.map((c) => `- Cotisation [${c.campaign?.title}] : ${formatMoney(c.amountDue)} (échéance le ${c.dueDate})`),
      ...memLoanDues.map((l) => `- Mensualité de prêt [${l.loan.purpose}] : ${formatMoney(l.amountDue)} (échéance le ${l.dueDate})`)
    ].join("\n");

    const replaceVars = (tmpl: string) => {
      return (tmpl || "")
        .replace(/{firstName}/g, m.firstName || "")
        .replace(/{lastName}/g, m.lastName || "")
        .replace(/{amountDue}/g, formatMoney(totalDuesAmount))
        .replace(/{details}/g, detailsStr)
        .replace(/{bankRib}/g, settings?.bankRib || "")
        .replace(/{name}/g, settings?.name || "")
        .replace(/{shortName}/g, settings?.shortName || "")
        .replace(/{treasurerName}/g, settings?.treasurerName || "");
    };

    const emailSubject = `🔴 RAPPEL : Cotisation ou Échéance impayée - ${settings?.shortName || "Mutuelle"}`;
    
    const emailBody = replaceVars(settings?.alertEmailTemplate || "");
    const smsBody = `RAPPEL ${settings?.shortName?.toUpperCase() || "MUTUELLE"}: Cher ${m.firstName} ${m.lastName}, votre compte présente un retard de paiement de ${formatMoney(totalDuesAmount)}. Merci de régler sous peu.`;
    const waBody = replaceVars(settings?.alertWhatsAppTemplate || "");

    return {
      Email: { subject: emailSubject, body: emailBody },
      SMS: { body: smsBody },
      WhatsApp: { body: waBody }
    };
  };

  // 2. Invoice printable selector
  const invoiceMember = members.find((m) => m.id === invoiceMemberId);
  const mContrArray = invoiceMember 
    ? contributions.filter((c) => c.memberId === invoiceMember.id) 
    : [];
  const mLoansArray = invoiceMember 
    ? loans.filter((l) => l.memberId === invoiceMember.id) 
    : [];

  const invoiceTotalPaid = mContrArray.reduce((s, c) => s + Number(c.amountPaid), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column Overdue Directory lists (2 cols width) */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 lg:col-span-2 space-y-5">
          <div>
            <h2 className="text-sm font-bold text-gray-900 flex items-center gap-1.5 leading-none">
              <ShieldAlert className="size-4.5 text-rose-600 animate-pulse shrink-0" />
              Registre Correctif d'Impayés & Retards
            </h2>
            <p className="text-xs text-gray-400 mt-1">Identifiez les retards, programmez des alertes ou envoyez des avis individuels.</p>
          </div>

          <div className="space-y-4">
            {/* Overdue contributions table */}
            <div>
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-widest flex items-center gap-1 mb-2.5">
                <AlertTriangle className="size-4 text-amber-500 shrink-0" />
                Cotisations Échues non Réglées ({overdueContributionsList.length})
              </h3>
              
              <div className="overflow-x-auto text-[11px] border border-gray-50 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold p-2.5">
                      <th className="p-2.5">Adhérent</th>
                      <th className="p-2.5">Campagne</th>
                      <th className="p-2.5">Date limite</th>
                      <th className="p-2.5 text-right">Montant Restant</th>
                      <th className="p-2.5 text-right">Relance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {overdueContributionsList.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/20">
                        <td className="p-2.5 font-semibold text-gray-900">
                          {item.member?.firstName} {item.member?.lastName}
                        </td>
                        <td className="p-2.5 text-gray-500 truncate max-w-[140px]">{item.campaign?.title}</td>
                        <td className="p-2.5 font-medium text-gray-400">{item.dueDate}</td>
                        <td className="p-2.5 text-right font-bold text-rose-600">{formatMoney(item.amountDue)}</td>
                        <td className="p-2.5 text-right">
                          <button
                            onClick={() => setSelectedNoticeMember(item.member || null)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-2 py-1 rounded-md text-[10px] cursor-pointer"
                          >
                            Relancer
                          </button>
                        </td>
                      </tr>
                    ))}
                    {overdueContributionsList.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-gray-400">
                          Aucune cotisation en souffrance ! Tout est parfaitement à jour.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Overdue loan repayments table */}
            <div className="pt-2">
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-widest flex items-center gap-1 mb-2.5">
                <AlertTriangle className="size-4 text-rose-500 shrink-0" />
                Mensualités de Prêts en Retard ({overdueLoansList.length})
              </h3>

              <div className="overflow-x-auto text-[11px] border border-gray-50 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold p-2.5">
                      <th className="p-2.5">Adhérent</th>
                      <th className="p-2.5">Objet du prêt</th>
                      <th className="p-2.5">Échéance due</th>
                      <th className="p-2.5 text-right">Mensualité</th>
                      <th className="p-2.5 text-right">Relance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {overdueLoansList.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/20">
                        <td className="p-2.5 font-semibold text-gray-900">
                          {item.member?.firstName} {item.member?.lastName}
                        </td>
                        <td className="p-2.5 text-gray-500 truncate max-w-[140px]">{item.loan.purpose}</td>
                        <td className="p-2.5 font-medium text-gray-400">{item.dueDate}</td>
                        <td className="p-2.5 text-right font-bold text-rose-600">{formatMoney(item.amountDue)}</td>
                        <td className="p-2.5 text-right">
                          <button
                            onClick={() => setSelectedNoticeMember(item.member || null)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-2 py-1 rounded-md text-[10px] cursor-pointer"
                          >
                            Relancer
                          </button>
                        </td>
                      </tr>
                    ))}
                    {overdueLoansList.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-gray-400">
                          Aucune mensualité de prêt en retard d'éligibilité.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Overdue Interactive Messenger widget (1 col width) */}
        <div>
          {selectedNoticeMember ? (
            (() => {
              const msgs = generateNoticeMessages(selectedNoticeMember);
              return (
                <div className="bg-white border border-gray-100 rounded-2xl shadow-xs p-5 space-y-4 animate-fade-in stick top-6">
                  
                  {/* Title card */}
                  <div className="flex justify-between items-start pb-2 border-b border-gray-100">
                    <div>
                      <h4 className="font-bold text-xs text-gray-900 leading-tight">
                        Avis de relance individuel
                      </h4>
                      <p className="text-[10px] text-gray-400 mt-1">Pour {selectedNoticeMember.firstName} {selectedNoticeMember.lastName}</p>
                    </div>
                    <button
                      onClick={() => setSelectedNoticeMember(null)}
                      className="text-gray-400 hover:text-gray-600 text-xs font-semibold"
                    >
                      Annuler
                    </button>
                  </div>

                  {/* Channel selectors split */}
                  <div className="flex bg-gray-50 p-1 rounded-xl">
                    <button
                      onClick={() => setActiveChannel("EMAIL")}
                      className={`w-1/3 py-2 text-center rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        activeChannel === "EMAIL" ? "bg-white text-slate-900 shadow-xs" : "text-gray-400"
                      }`}
                    >
                      Email
                    </button>
                    <button
                      onClick={() => setActiveChannel("WHATSAPP")}
                      className={`w-1/3 py-2 text-center rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        activeChannel === "WHATSAPP" ? "bg-white text-slate-900 shadow-xs" : "text-gray-400"
                      }`}
                    >
                      WhatsApp
                    </button>
                    <button
                      onClick={() => setActiveChannel("SMS")}
                      className={`w-1/3 py-2 text-center rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        activeChannel === "SMS" ? "bg-white text-slate-900 shadow-xs" : "text-gray-400"
                      }`}
                    >
                      SMS
                    </button>
                  </div>

                  {/* Core generated messages copy box container */}
                  <div className="space-y-3.5 text-xs">
                    {activeChannel === "EMAIL" && (
                      <>
                        <div>
                          <label className="text-gray-400 text-[9px] uppercase font-bold">Objet du Message</label>
                          <div className="p-2 bg-gray-50 border border-gray-100 rounded-lg text-[11px] font-semibold text-gray-800 mt-1">
                            {msgs.Email.subject}
                          </div>
                        </div>
                        <div>
                          <label className="text-gray-400 text-[9px] uppercase font-bold">Corps du Courriel</label>
                          <textarea
                            readOnly
                            rows={8}
                            value={msgs.Email.body}
                            className="w-full bg-gray-50 border border-gray-100 p-2.5 rounded-lg text-[10px] font-mono mt-1 text-gray-700 leading-relaxed focus:outline-hidden"
                          />
                        </div>
                        <button
                          onClick={() => handleCopyNotice(msgs.Email.body)}
                          className="w-full bg-slate-900 hover:bg-slate-850 text-white font-bold p-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                        >
                          {copied ? (
                            <> <Check className="size-4 text-emerald-400" /> Copié dans le presse-papiers </>
                          ) : (
                            <> <Copy className="size-4" /> Copier l'avis par e-mail </>
                          )}
                        </button>
                      </>
                    )}

                    {activeChannel === "WHATSAPP" && (
                      <>
                        <div>
                          <label className="text-gray-400 text-[9px] uppercase font-bold">Message WhatsApp</label>
                          <textarea
                            readOnly
                            rows={9}
                            value={msgs.WhatsApp.body}
                            className="w-full bg-gray-50 border border-gray-100 p-2.5 rounded-lg text-[10px] font-mono mt-1 text-gray-700 leading-relaxed focus:outline-hidden"
                          />
                        </div>
                        <button
                          onClick={() => handleCopyNotice(msgs.WhatsApp.body)}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                        >
                          {copied ? (
                            <> <Check className="size-4 text-white" /> Copié avec succès ! </>
                          ) : (
                            <> <MessageSquare className="size-4" /> Copier le texte WhatsApp </>
                          )}
                        </button>
                      </>
                    )}

                    {activeChannel === "SMS" && (
                      <>
                        <div>
                          <label className="text-gray-400 text-[9px] uppercase font-bold">Message SMS</label>
                          <textarea
                            readOnly
                            rows={6}
                            value={msgs.SMS.body}
                            className="w-full bg-gray-50 border border-gray-100 p-2.5 rounded-lg text-[10px] font-mono mt-1 text-gray-700 leading-relaxed focus:outline-hidden"
                          />
                        </div>
                        <button
                          onClick={() => handleCopyNotice(msgs.SMS.body)}
                          className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold p-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                        >
                          {copied ? (
                            <> <Check className="size-4 text-white" /> Prêt à envoyer ! </>
                          ) : (
                            <> <Send className="size-4" /> Copier l'alerte SMS </>
                          )}
                        </button>
                      </>
                    )}
                  </div>

                </div>
              );
            })()
          ) : (
            <div className="bg-gray-50/50 border border-dashed border-gray-200 rounded-2xl p-8 text-center h-[340px] flex flex-col justify-center items-center text-gray-400">
              <Bell className="size-11 text-gray-300 stroke-1 mb-2.5" />
              <h3 className="font-bold text-gray-700 text-xs text-center">Boîte de Notifications</h3>
              <p className="text-[11px] text-gray-400 max-w-[180px] mx-auto mt-1 leading-normal">
                Cliquez sur le bouton de relance d'un versement en retard pour compiler les messages pré-conçus.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Invoice Generator Panel Section */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-gray-50 pb-5">
          <div>
            <h2 className="text-sm font-bold text-gray-900 flex items-center gap-1.5 leading-none">
              <Receipt className="size-4.5 text-indigo-500 shrink-0" />
              Générateur d'État de Situation Individuelle
            </h2>
            <p className="text-xs text-gray-400 mt-1">Générez un bilan comptable individuel prêt pour impression ou envoi PDF.</p>
          </div>

          <div className="flex items-center gap-3 select-none">
            <span className="text-xs text-gray-400 font-bold uppercase shrink-0">Pour l'adhérent :</span>
            <select
              value={invoiceMemberId}
              onChange={(e) => setInvoiceMemberId(e.target.value)}
              className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-hidden"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Invoice template view */}
        {invoiceMember ? (
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-6 text-xs text-gray-700 space-y-6 max-w-2xl mx-auto shadow-inner">
            
            {/* Header section */}
            <div className="flex justify-between items-start border-b border-slate-200/50 pb-5">
              <div>
                <h3 className="font-bold text-sm text-slate-800 tracking-wide uppercase">Mutuelle Étoile Solidarité</h3>
                <p className="text-[10px] text-gray-400 mt-1">15 Rue de la Solidarité, Paris, France</p>
                <p className="text-[10px] text-gray-400">admin@mutuelle-etoile.org</p>
              </div>
              <div className="text-right">
                <span className="text-[9px] bg-slate-900 text-white font-bold px-2 py-0.5 rounded-sm uppercase tracking-wide">
                  Quittance Financière
                </span>
                <p className="text-[10px] text-gray-400 mt-2 font-mono">Date d'édition : {new Date().toISOString().split("T")[0]}</p>
              </div>
            </div>

            {/* Profile split */}
            <div className="grid grid-cols-2 gap-4 border-b border-slate-200/50 pb-4">
              <div>
                <span className="text-gray-400 text-[10px] uppercase font-bold">Identifiant Adhérent</span>
                <p className="font-bold text-slate-800 mt-1">{invoiceMember.firstName} {invoiceMember.lastName}</p>
                <p className="text-[10px] text-gray-400 mt-0.5 font-mono">{invoiceMember.matricule}</p>
                <p className="text-[10px] text-gray-400 mt-1">{invoiceMember.address}</p>
              </div>
              <div className="text-right">
                <span className="text-gray-400 text-[10px] uppercase font-bold">Statut Adhésion</span>
                <p className="font-bold text-slate-800 mt-1">{invoiceMember.category}</p>
                <span className={`px-2 py-0.5 rounded-md font-bold text-[9px] mt-2 inline-block ${
                  invoiceMember.status === "A_JOUR" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                }`}>
                  {invoiceMember.status === "A_JOUR" ? "CONFORME / À JOUR" : "RETARD ÉCHEANCES"}
                </span>
              </div>
            </div>

            {/* Content lines */}
            <div className="space-y-3">
              <span className="text-gray-400 text-[10px] uppercase font-bold">Historique des émargements enregistrés</span>
              
              <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                {mContrArray.map((co) => {
                  const campaign = campaigns.find((c) => c.id === co.campaignId);
                  return (
                    <div key={co.id} className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-slate-100">
                      <div>
                        <p className="font-semibold text-gray-800">{campaign?.title || "Cotisation"}</p>
                        <span className="text-[9px] text-gray-400">Statut : {co.status} ({co.datePaid || "Échu"})</span>
                      </div>
                      <span className="font-bold text-gray-900">{formatMoney(co.amountPaid)}</span>
                    </div>
                  );
                })}
                {mContrArray.length === 0 && (
                  <p className="text-center py-4 text-gray-400">Aucun historique d'habitation de cotisation.</p>
                )}
              </div>
            </div>

            {/* Loans if any */}
            {mLoansArray.length > 0 && (
              <div className="space-y-3">
                <span className="text-gray-400 text-[10px] uppercase font-bold">Encours Crédits & Solidarité</span>
                <div className="space-y-2">
                  {mLoansArray.map((loan) => {
                    const totalRefund = loan.repayments.reduce((s, r)=> s+r.amountPaid, 0);
                    return (
                      <div key={loan.id} className="bg-white p-2.5 rounded-lg border border-slate-100 flex justify-between">
                        <div>
                          <p className="font-semibold text-gray-800">Prêt d'Entraide — {loan.purpose}</p>
                          <span className="text-[9px] text-gray-400">Total payé : {formatMoney(totalRefund)} sur {formatMoney(loan.amount)} (Taux {loan.rate}%)</span>
                        </div>
                        <span className="font-bold text-slate-800">{loan.status}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Signatures section block */}
            <div className="flex justify-between items-end pt-6 border-t border-slate-200/50 mt-4 leading-normal">
              <div>
                <p className="text-[10px] font-bold text-gray-400">Sceau & Trésorerie Mutuelle</p>
                <div className="h-12 w-28 bg-slate-200/30 rounded-lg mt-2 flex items-center justify-center text-[10px] text-gray-400 italic">
                  Étoile Ségur
                </div>
              </div>
              
              <button
                onClick={() => window.print()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Printer className="size-3.5" /> Imprimer / Publier (PDF)
              </button>
            </div>

          </div>
        ) : (
          <p className="text-center py-10 text-gray-400">Aucun membre sélectionné.</p>
        )}
      </div>
    </div>
  );
};
