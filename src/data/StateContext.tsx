/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import { Member, ContributionCampaign, MemberContribution, Loan, Assembly, Transaction, LoanRepayment, Assembly as AssemblyType, Resolution, AssociationSettings, AppUser, UserRole } from "../types";
import { initialMembers, initialCampaigns, initialMemberContributions, initialLoans, initialAssemblies, initialTransactions } from "./mockData";
import { 
  dbFetchMembers, 
  dbSaveMember, 
  dbDeleteMember, 
  dbFetchCampaigns, 
  dbSaveCampaign, 
  dbFetchContributions, 
  dbSaveContribution, 
  dbFetchLoans, 
  dbSaveLoan, 
  dbFetchAssemblies, 
  dbSaveAssembly, 
  dbFetchTransactions, 
  dbSaveTransaction, 
  dbFetchSettings, 
  dbSaveSettings, 
  dbFetchUsers, 
  dbSaveUser, 
  dbDeleteUser, 
  bulkUploadToSupabase,
  testSupabaseConnection
} from "../lib/supabaseSync";

interface StateContextType {
  members: Member[];
  campaigns: ContributionCampaign[];
  contributions: MemberContribution[];
  loans: Loan[];
  assemblies: Assembly[];
  transactions: Transaction[];
  currency: string;
  setCurrency: (currency: string) => void;
  settings: AssociationSettings;
  updateSettings: (settings: AssociationSettings) => void;
  users: AppUser[];
  currentUser: AppUser | null;
  setCurrentUser: (user: AppUser | null) => void;
  addUser: (user: Omit<AppUser, "id">) => void;
  updateUser: (user: AppUser) => void;
  deleteUser: (userId: string) => void;
  addMember: (member: Omit<Member, "id" | "matricule" | "joinDate">) => void;
  updateMember: (member: Member) => void;
  deleteMember: (memberId: string) => void;
  addCampaign: (campaign: Omit<ContributionCampaign, "id" | "createdAt" | "status">) => void;
  payContribution: (campaignId: string, memberId: string, amount: number) => void;
  addLoan: (loan: Omit<Loan, "id" | "status" | "repayments" | "startDate">) => void;
  approveLoan: (loanId: string) => void;
  rejectLoan: (loanId: string) => void;
  repayLoanInstallment: (loanId: string, repaymentId: string, amountPaid: number) => void;
  addAssembly: (assembly: Omit<Assembly, "id" | "status" | "attendees" | "resolutions">) => void;
  updateAssembly: (assembly: Assembly) => void;
  voteResolution: (assemblyId: string, resolutionId: string, voteType: "FOR" | "AGAINST" | "ABSTAIN") => void;
  addManualTransaction: (transaction: Omit<Transaction, "id" | "date">) => void;
  resetToDefault: () => void;
  supabaseEnabled: boolean;
  setSupabaseEnabled: (enabled: boolean) => Promise<boolean>;
  supabaseStatus: "disconnected" | "connecting" | "connected" | "error";
  supabaseError: string | null;
  triggerSupabaseUpload: () => Promise<{ success: boolean; errors: string[] }>;
  triggerSupabaseDownload: () => Promise<{ success: boolean; error?: string }>;
}

const StateContext = createContext<StateContextType | undefined>(undefined);

const initialUsers: AppUser[] = [
  {
    id: "usr_1",
    username: "admin",
    fullName: "Sophie Kovalevsky (Trésorier)",
    email: "tresorier@mutuelle-etoile.org",
    role: "ADMIN",
    isActive: true
  },
  {
    id: "usr_2",
    username: "mamadou",
    fullName: "Mamadou NDIAYE (Président)",
    email: "president@mutuelle-etoile.org",
    role: "PRESIDENT",
    isActive: true
  },
  {
    id: "usr_3",
    username: "sophie",
    fullName: "Sophie KOVALEVSKY",
    email: "sophie@mutuelle-etoile.org",
    role: "TRESORIER",
    isActive: true
  },
  {
    id: "usr_4",
    username: "chantal",
    fullName: "Chantal Lawson (Secrétaire)",
    email: "secretaire@mutuelle-etoile.org",
    role: "SECRETAIRE",
    associatedMemberId: "mem_7",
    isActive: true
  },
  {
    id: "usr_5",
    username: "amadou",
    fullName: "Amadou Diallo",
    email: "a.diallo@email.com",
    role: "MEMBRE",
    associatedMemberId: "mem_1",
    isActive: true
  },
  {
    id: "usr_6",
    username: "kofi",
    fullName: "Kofi Mensah",
    email: "k.mensah@email.com",
    role: "MEMBRE",
    associatedMemberId: "mem_3",
    isActive: true
  }
];

export const StateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<string>("FCFA");
  const [members, setMembers] = useState<Member[]>([]);
  const [campaigns, setCampaigns] = useState<ContributionCampaign[]>([]);
  const [contributions, setContributions] = useState<MemberContribution[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [assemblies, setAssemblies] = useState<Assembly[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [currentUser, setCurrentUserState] = useState<AppUser | null>(null);
  const [settings, setSettings] = useState<AssociationSettings>({
    name: "Mutuelle Étoile Solidarité",
    shortName: "Mutuelle Étoile",
    registrationNumber: "ASSO-2024-8891-PD",
    address: "15 Rue de la Solidarité, Paris, France",
    email: "admin@mutuelle-etoile.org",
    phone: "+33 1 45 67 89 10",
    bankRib: "FR76 3000 4000 0123 4567 8901 234",
    presidentName: "Mamadou NDIAYE",
    treasurerName: "Sophie KOVALEVSKY",
    defaultLoanRate: 2,
    defaultLoanDuration: 6,
    defaultContributionAmount: 150,
    alertEmailTemplate: "Bonjour {firstName} {lastName},\n\nSauf erreur ou omission de notre part, nous constatons que votre compte d'adhérent présente un solde restant dû de {amountDue}.\n\nDétails des retards :\n{details}\n\nWe vous prions de régulariser cette situation sous référence.\n\nCordialement,\nLe Bureau Administratif.",
    alertWhatsAppTemplate: "*🚨 ALERTE RAPPEL - MUTUELLE ÉTOILE SOLIDARITÉ*\n\nCher(e) *{firstName} {lastName}*,\n\nVotre compte d'adhérent présente un retard de paiement d'un montant total de *{amountDue}*.\n\nRetards :\n{details}\n\nMerci de vous rapprocher de la trésorerie.\n\n_Cordialement,_",
    logoUrl: "",
  });

  const [supabaseEnabled, setSupabaseEnabledState] = useState<boolean>(false);
  const [supabaseStatus, setSupabaseStatus] = useState<"disconnected" | "connecting" | "connected" | "error">("disconnected");
  const [supabaseError, setSupabaseError] = useState<string | null>(null);

  // Load from LocalStorage or Fallback to initial Mock Data
  useEffect(() => {
    let savedCurrency = localStorage.getItem("mutual_currency") || "FCFA";
    if (savedCurrency === "€" || savedCurrency === "DH") {
      savedCurrency = "FCFA";
      localStorage.setItem("mutual_currency", "FCFA");
    }
    const savedMembers = localStorage.getItem("mutual_members");
    const savedCampaigns = localStorage.getItem("mutual_campaigns");
    const savedContributions = localStorage.getItem("mutual_contributions");
    const savedLoans = localStorage.getItem("mutual_loans");
    const savedAssemblies = localStorage.getItem("mutual_assemblies");
    const savedTransactions = localStorage.getItem("mutual_transactions");
    const savedSettings = localStorage.getItem("mutual_settings");
    const savedUsers = localStorage.getItem("mutual_users");
    const savedCurrentUser = localStorage.getItem("mutual_current_user");
    const savedSupabaseEnabled = localStorage.getItem("mutual_supabase_enabled") === "true";

    setCurrencyState(savedCurrency);
    
    // Warm cache instantly
    const m = savedMembers ? JSON.parse(savedMembers) : initialMembers;
    const c = savedCampaigns ? JSON.parse(savedCampaigns) : initialCampaigns;
    const co = savedContributions ? JSON.parse(savedContributions) : initialMemberContributions;
    const l = savedLoans ? JSON.parse(savedLoans) : initialLoans;
    const a = savedAssemblies ? JSON.parse(savedAssemblies) : initialAssemblies;
    const t = savedTransactions ? JSON.parse(savedTransactions) : initialTransactions;

    setMembers(m);
    setCampaigns(c);
    setContributions(co);
    setLoans(l);
    setAssemblies(a);
    setTransactions(t);
    
    const loadedUsers = savedUsers ? JSON.parse(savedUsers) : initialUsers;
    setUsers(loadedUsers);

    if (savedCurrentUser) {
      try {
        setCurrentUserState(JSON.parse(savedCurrentUser));
      } catch (e) {
        setCurrentUserState(loadedUsers[0] || null);
      }
    } else {
      setCurrentUserState(loadedUsers[0] || null);
    }

    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (e) {
        console.error("Failed to parse saved settings", e);
      }
    }

    // Connect and pull Supabase if enabled
    if (savedSupabaseEnabled) {
      setSupabaseEnabledState(true);
      setSupabaseStatus("connecting");
      
      const pullFromSupabase = async () => {
        try {
          const dbMembers = await dbFetchMembers();
          const dbCampaigns = await dbFetchCampaigns();
          const dbContributions = await dbFetchContributions();
          const dbLoans = await dbFetchLoans();
          const dbAssemblies = await dbFetchAssemblies();
          const dbTransactions = await dbFetchTransactions();
          const dbUsers = await dbFetchUsers();
          const dbSettings = await dbFetchSettings();

          setMembers(dbMembers && dbMembers.length > 0 ? dbMembers : m);
          setCampaigns(dbCampaigns && dbCampaigns.length > 0 ? dbCampaigns : c);
          setContributions(dbContributions && dbContributions.length > 0 ? dbContributions : co);
          setLoans(dbLoans && dbLoans.length > 0 ? dbLoans : l);
          setAssemblies(dbAssemblies && dbAssemblies.length > 0 ? dbAssemblies : a);
          setTransactions(dbTransactions && dbTransactions.length > 0 ? dbTransactions : t);
          if (dbUsers && dbUsers.length > 0) setUsers(dbUsers);
          if (dbSettings) setSettings(dbSettings);

          setSupabaseStatus("connected");
        } catch (err: any) {
          console.warn("Supabase initial pull failed, using local fallback:", err);
          setSupabaseStatus("error");
          setSupabaseError(err.message || "Erreur de chargement");
        }
      };

      pullFromSupabase();
    }
  }, []);

  // Sync to LocalStorage
  const saveAll = (
    m: Member[],
    c: ContributionCampaign[],
    co: MemberContribution[],
    l: Loan[],
    a: Assembly[],
    t: Transaction[]
  ) => {
    localStorage.setItem("mutual_members", JSON.stringify(m));
    localStorage.setItem("mutual_campaigns", JSON.stringify(c));
    localStorage.setItem("mutual_contributions", JSON.stringify(co));
    localStorage.setItem("mutual_loans", JSON.stringify(l));
    localStorage.setItem("mutual_assemblies", JSON.stringify(a));
    localStorage.setItem("mutual_transactions", JSON.stringify(t));
  };

  const setCurrency = (curr: string) => {
    setCurrencyState(curr);
    localStorage.setItem("mutual_currency", curr);
  };

  const updateSettings = (newSettings: AssociationSettings) => {
    setSettings(newSettings);
    localStorage.setItem("mutual_settings", JSON.stringify(newSettings));

    if (supabaseEnabled) {
      dbSaveSettings(newSettings).catch(err => console.error("Supabase Save Settings Error:", err));
    }
  };

  const resetToDefault = () => {
    setCurrencyState("FCFA");
    setMembers(initialMembers);
    setCampaigns(initialCampaigns);
    setContributions(initialMemberContributions);
    setLoans(initialLoans);
    setAssemblies(initialAssemblies);
    setTransactions(initialTransactions);
    
    const defaultSett = {
      name: "Mutuelle Étoile Solidarité",
      shortName: "Mutuelle Étoile",
      registrationNumber: "ASSO-2024-8891-PD",
      address: "15 Rue de la Solidarité, Paris, France",
      email: "admin@mutuelle-etoile.org",
      phone: "+33 1 45 67 89 10",
      bankRib: "FR76 3000 4000 0123 4567 8901 234",
      presidentName: "Mamadou NDIAYE",
      treasurerName: "Sophie KOVALEVSKY",
      defaultLoanRate: 2,
      defaultLoanDuration: 6,
      defaultContributionAmount: 150,
      alertEmailTemplate: "Bonjour {firstName} {lastName},\n\nSauf erreur ou omission de notre part, nous constatons que votre compte d'adhérent présente un solde restant dû de {amountDue}.\n\nDétails des retards :\n{details}\n\nNous vous prions de régulariser cette situation sous référence.\n\nCordialement,\nLe Bureau Administratif.",
      alertWhatsAppTemplate: "*🚨 ALERTE RAPPEL - MUTUELLE ÉTOILE SOLIDARITÉ*\n\nCher(e) *{firstName} {lastName}*,\n\nVotre compte d'adhérent présente un retard de paiement d'un montant total de *{amountDue}*.\n\nRetards :\n{details}\n\nMerci de vous rapprocher de la trésorerie.\n\n_Cordialement,_",
      logoUrl: "",
    };
    setSettings(defaultSett);
    localStorage.setItem("mutual_settings", JSON.stringify(defaultSett));
    saveAll(initialMembers, initialCampaigns, initialMemberContributions, initialLoans, initialAssemblies, initialTransactions);
  };

  // 1. Members Accounting
  const addMember = (newMem: Omit<Member, "id" | "matricule" | "joinDate">) => {
    const today = new Date().toISOString().split("T")[0];
    const year = new Date().getFullYear();
    const matricule = `MEM-${year}-${String(members.length + 1).padStart(3, "0")}`;
    const id = `mem_${Date.now()}`;

    const newMember: Member = { ...newMem, id, matricule, joinDate: today, status: "A_JOUR" };
    const updatedMembers: Member[] = [...members, newMember];

    // Auto load current Campaigns as Unpaid for new member
    const newContributions: MemberContribution[] = [...contributions];
    campaigns.forEach((camp) => {
      newContributions.push({
        id: `contr_${camp.id}_${id}`,
        campaignId: camp.id,
        memberId: id,
        amountPaid: 0,
        status: "NON_PAYE",
      });
    });

    setMembers(updatedMembers);
    setContributions(newContributions);
    saveAll(updatedMembers, campaigns, newContributions, loans, assemblies, transactions);

    if (supabaseEnabled) {
      dbSaveMember(newMember).catch(err => console.error("Supabase Save Member Error:", err));
      newContributions.filter(co => co.memberId === id).forEach(co => {
        dbSaveContribution(co).catch(err => console.error("Supabase Save contribution error:", err));
      });
    }
  };

  const updateMember = (updated: Member) => {
    const updatedMembers = members.map((m) => (m.id === updated.id ? updated : m));
    setMembers(updatedMembers);
    saveAll(updatedMembers, campaigns, contributions, loans, assemblies, transactions);

    if (supabaseEnabled) {
      dbSaveMember(updated).catch(err => console.error("Supabase Save Member Error:", err));
    }
  };

  const deleteMember = (memberId: string) => {
    const updatedMembers = members.filter((m) => m.id !== memberId);
    setMembers(updatedMembers);
    
    // Also clean up contributions and loans associated with this member to maintain UI consistencies
    const updatedContributions = contributions.filter((c) => c.memberId !== memberId);
    const updatedLoans = loans.filter((l) => l.memberId !== memberId);
    
    setContributions(updatedContributions);
    setLoans(updatedLoans);
    
    saveAll(updatedMembers, campaigns, updatedContributions, updatedLoans, assemblies, transactions);

    if (supabaseEnabled) {
      dbDeleteMember(memberId).catch(err => console.error("Supabase Delete Member Error:", err));
    }
  };

  // 2. Campaigns & Contributions
  const addCampaign = (newCamp: Omit<ContributionCampaign, "id" | "createdAt" | "status">) => {
    const id = `camp_${Date.now()}`;
    const today = new Date().toISOString().split("T")[0];
    const campaign: ContributionCampaign = {
      ...newCamp,
      id,
      createdAt: today,
    };

    const updatedCampaigns = [...campaigns, campaign];

    // Generate unpaid receipts for all current members
    const newContributions = [...contributions];
    const campaignContributions: MemberContribution[] = [];
    members.forEach((m) => {
      const co: MemberContribution = {
        id: `contr_${id}_${m.id}`,
        campaignId: id,
        memberId: m.id,
        amountPaid: 0,
        status: "NON_PAYE",
      };
      newContributions.push(co);
      campaignContributions.push(co);
    });

    setCampaigns(updatedCampaigns);
    setContributions(newContributions);
    saveAll(members, updatedCampaigns, newContributions, loans, assemblies, transactions);

    if (supabaseEnabled) {
      dbSaveCampaign(campaign).catch(err => console.error("Supabase Save Campaign Error:", err));
      campaignContributions.forEach(co => {
        dbSaveContribution(co).catch(err => console.error("Supabase Save Contribution error:", err));
      });
    }
  };

  const payContribution = (campaignId: string, memberId: string, amount: number) => {
    const campaign = campaigns.find((c) => c.id === campaignId);
    if (!campaign) return;

    let targetContribution = contributions.find(
      (co) => co.campaignId === campaignId && co.memberId === memberId
    );

    let updatedContributions: MemberContribution[] = [];
    const today = new Date().toISOString().split("T")[0];

    // Read member info to log beautifully
    const member = members.find((m) => m.id === memberId);
    const memberName = member ? `${member.firstName} ${member.lastName}` : "Membre";

    if (targetContribution) {
      updatedContributions = contributions.map((co) => {
        if (co.campaignId === campaignId && co.memberId === memberId) {
          const newAmountPaid = Number(co.amountPaid) + Number(amount);
          const status = newAmountPaid >= campaign.amount ? "PAYE" : newAmountPaid > 0 ? "PARTIEL" : "NON_PAYE";
          return {
            ...co,
            amountPaid: newAmountPaid,
            status,
            datePaid: today,
          };
        }
        return co;
      });
    } else {
      const coId = `contr_${campaignId}_${memberId}`;
      const status = amount >= campaign.amount ? "PAYE" : amount > 0 ? "PARTIEL" : "NON_PAYE";
      updatedContributions = [
        ...contributions,
        {
          id: coId,
          campaignId,
          memberId,
          amountPaid: amount,
          status,
          datePaid: today,
        },
      ];
    }

    // Register receipt of transaction in general cashbook
    const txId = `tx_${Date.now()}`;
    const newTx: Transaction = {
      id: txId,
      date: today,
      description: `Encaissement Cotisation [${campaign.title}] - ${memberName}`,
      type: "RECETTE",
      category: "COTISATION",
      amount: Number(amount),
      referenceId: campaignId,
    };

    const updatedTransactions = [...transactions, newTx];

    // Refresh member outstanding status in case they paid overdue
    const updatedMembers = members.map((m) => {
      if (m.id === memberId) {
        // Simple recalculation - if they have unpaid dues they might be late, but we mark as à jour if paid enough
        return { ...m, status: "A_JOUR" as const };
      }
      return m;
    });

    setContributions(updatedContributions);
    setTransactions(updatedTransactions);
    setMembers(updatedMembers);
    saveAll(updatedMembers, campaigns, updatedContributions, loans, assemblies, updatedTransactions);

    if (supabaseEnabled) {
      const co = updatedContributions.find((c) => c.campaignId === campaignId && c.memberId === memberId);
      if (co) dbSaveContribution(co).catch(err => console.error("Supabase Save Contribution Error:", err));
      dbSaveTransaction(newTx).catch(err => console.error("Supabase Save Receipt Transaction Error:", err));
      const mObj = updatedMembers.find((m) => m.id === memberId);
      if (mObj) dbSaveMember(mObj).catch(err => console.error("Supabase Save Member Status Error:", err));
    }
  };

  // 3. Loans Management
  const addLoan = (newLoan: Omit<Loan, "id" | "status" | "repayments" | "startDate">) => {
    const id = `loan_${Date.now()}`;
    const today = new Date().toISOString().split("T")[0];
    const loan: Loan = {
      ...newLoan,
      id,
      startDate: today,
      status: "EN_ATTENTE",
      repayments: [],
    };

    const updatedLoans = [...loans, loan];
    setLoans(updatedLoans);
    saveAll(members, campaigns, contributions, updatedLoans, assemblies, transactions);

    if (supabaseEnabled) {
      dbSaveLoan(loan).catch(err => console.error("Supabase Save Loan Error:", err));
    }
  };

  const approveLoan = (loanId: string) => {
    const loan = loans.find((l) => l.id === loanId);
    if (!loan) return;

    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    // Calculate monthly repayments with interest
    // Total payback = Principal * (1 + (rate * duration / 100))
    // Or constant monthly annuities: e.g. amount * (1 + interestRate/100) / duration
    const totalWithInterest = loan.amount * (1 + (loan.rate * loan.durationMonths) / 100);
    const monthlyAmount = Math.round((totalWithInterest / loan.durationMonths) * 100) / 100;

    const repayments: LoanRepayment[] = [];
    for (let i = 1; i <= loan.durationMonths; i++) {
      const nextDate = new Date(today);
      nextDate.setMonth(today.getMonth() + i);
      const dueDateStr = nextDate.toISOString().split("T")[0];

      repayments.push({
        id: `rep_${loanId}_${i}`,
        dueDate: dueDateStr,
        amountDue: monthlyAmount,
        amountPaid: 0,
        status: "NON_PAYE",
      });
    }

    const updatedLoans = loans.map((l) => {
      if (l.id === loanId) {
        return {
          ...l,
          status: "EN_COURS" as const,
          repayments,
        };
      }
      return l;
    });

    // Book the disbursement of the loan in our accounting registry (Expenditure/Outflow)
    const member = members.find((m) => m.id === loan.memberId);
    const memberName = member ? `${member.firstName} ${member.lastName}` : "Adhérent";

    const txId = `tx_${Date.now()}`;
    const newTx: Transaction = {
      id: txId,
      date: todayStr,
      description: `Déboursement de Prêt Accordé - ${memberName}`,
      type: "DEPENSE",
      category: "DEBOURSEMENT_PRET",
      amount: loan.amount,
      referenceId: loanId,
    };

    const updatedTransactions = [...transactions, newTx];

    setLoans(updatedLoans);
    setTransactions(updatedTransactions);
    saveAll(members, campaigns, contributions, updatedLoans, assemblies, updatedTransactions);

    if (supabaseEnabled) {
      const lApproved = updatedLoans.find(l => l.id === loanId);
      if (lApproved) dbSaveLoan(lApproved).catch(err => console.error("Supabase Approve Loan Error:", err));
      dbSaveTransaction(newTx).catch(err => console.error("Supabase Save Outflow Transaction Error:", err));
    }
  };

  const rejectLoan = (loanId: string) => {
    const updatedLoans = loans.map((l) => {
      if (l.id === loanId) {
        return { ...l, status: "REJETE" as const };
      }
      return l;
    });

    setLoans(updatedLoans);
    saveAll(members, campaigns, contributions, updatedLoans, assemblies, transactions);

    if (supabaseEnabled) {
      const lRejected = updatedLoans.find(l => l.id === loanId);
      if (lRejected) dbSaveLoan(lRejected).catch(err => console.error("Supabase Reject Loan Error:", err));
    }
  };

  const repayLoanInstallment = (loanId: string, repaymentId: string, amountPaid: number) => {
    const loan = loans.find((l) => l.id === loanId);
    if (!loan) return;

    const member = members.find((m) => m.id === loan.memberId);
    const memberName = member ? `${member.firstName} ${member.lastName}` : "Adhérent";
    const todayStr = new Date().toISOString().split("T")[0];

    const updatedLoans = loans.map((l) => {
      if (l.id === loanId) {
        const updatedRepayments = l.repayments.map((rep) => {
          if (rep.id === repaymentId) {
            const newPaid = Number(rep.amountPaid) + Number(amountPaid);
            const status = newPaid >= rep.amountDue ? "PAYE" : "PARTIEL"; // treat as PAYE if full
            return {
              ...rep,
              amountPaid: newPaid,
              status: status as "PAYE" | "NON_PAYE" | "RETARD",
              datePaid: todayStr,
            };
          }
          return rep;
        });

        // Check if all repayments are completed
        const allSettled = updatedRepayments.every((rep) => rep.status === "PAYE");

        return {
          ...l,
          status: allSettled ? ("SOLDE" as const) : l.status,
          repayments: updatedRepayments,
        };
      }
      return l;
    });

    // Book the credit inflow transaction (Recette)
    const txId = `tx_${Date.now()}`;
    const newTx: Transaction = {
      id: txId,
      date: todayStr,
      description: `Remboursement Mensualité Prêt - ${memberName}`,
      type: "RECETTE",
      category: "REMBOURSEMENT_PRET",
      amount: Number(amountPaid),
      referenceId: loanId,
    };

    const updatedTransactions = [...transactions, newTx];

    setLoans(updatedLoans);
    setTransactions(updatedTransactions);
    saveAll(members, campaigns, contributions, updatedLoans, assemblies, updatedTransactions);

    if (supabaseEnabled) {
      const lRepaid = updatedLoans.find(l => l.id === loanId);
      if (lRepaid) dbSaveLoan(lRepaid).catch(err => console.error("Supabase Repay Installment Loan Error:", err));
      dbSaveTransaction(newTx).catch(err => console.error("Supabase Save Inflow Transaction Error:", err));
    }
  };

  // 4. General Assemblies
  const addAssembly = (newAss: Omit<Assembly, "id" | "status" | "attendees" | "resolutions">) => {
    const id = `ass_${Date.now()}`;
    const assembly: Assembly = {
      ...newAss,
      id,
      status: "PREVUE",
      attendees: [],
      resolutions: [],
    };

    const updatedAssemblies = [...assemblies, assembly];
    setAssemblies(updatedAssemblies);
    saveAll(members, campaigns, contributions, loans, updatedAssemblies, transactions);

    if (supabaseEnabled) {
      dbSaveAssembly(assembly).catch(err => console.error("Supabase Save Assembly Error:", err));
    }
  };

  const updateAssembly = (updatedAss: Assembly) => {
    const updatedAssemblies = assemblies.map((a) => (a.id === updatedAss.id ? updatedAss : a));
    setAssemblies(updatedAssemblies);
    saveAll(members, campaigns, contributions, loans, updatedAssemblies, transactions);

    if (supabaseEnabled) {
      dbSaveAssembly(updatedAss).catch(err => console.error("Supabase Save Assembly Status Error:", err));
    }
  };

  const voteResolution = (assemblyId: string, resolutionId: string, voteType: "FOR" | "AGAINST" | "ABSTAIN") => {
    const updatedAssemblies = assemblies.map((a) => {
      if (a.id === assemblyId) {
        const updatedResolutions = a.resolutions.map((res) => {
          if (res.id === resolutionId) {
            let matches = { ...res };
            if (voteType === "FOR") matches.votesFor += 1;
            else if (voteType === "AGAINST") matches.votesAgainst += 1;
            else if (voteType === "ABSTAIN") matches.votesAbstain += 1;

            // Simple majority rule for results
            const total = matches.votesFor + matches.votesAgainst + matches.votesAbstain;
            if (total > 0) {
              matches.result = matches.votesFor > matches.votesAgainst ? "ADOPTEE" : "REJETEE";
            }
            return matches;
          }
          return res;
        });
        return { ...a, resolutions: updatedResolutions };
      }
      return a;
    });

    setAssemblies(updatedAssemblies as AssemblyType[]);
    saveAll(members, campaigns, contributions, loans, updatedAssemblies as AssemblyType[], transactions);

    if (supabaseEnabled) {
      const updatedAss = updatedAssemblies.find(a => a.id === assemblyId);
      if (updatedAss) dbSaveAssembly(updatedAss as Assembly).catch(err => console.error("Supabase Save Assembly Vote Error:", err));
    }
  };

  // 5. Accounting manual entry
  const addManualTransaction = (tx: Omit<Transaction, "id" | "date">) => {
    const today = new Date().toISOString().split("T")[0];
    const newTx: Transaction = {
      ...tx,
      id: `tx_${Date.now()}`,
      date: today,
    };

    const updatedTransactions = [...transactions, newTx];
    setTransactions(updatedTransactions);
    saveAll(members, campaigns, contributions, loans, assemblies, updatedTransactions);

    if (supabaseEnabled) {
      dbSaveTransaction(newTx).catch(err => console.error("Supabase Save Manual Transaction Error:", err));
    }
  };

  // 6. User and Role Management methods
  const setCurrentUser = (usr: AppUser | null) => {
    setCurrentUserState(usr);
    if (usr) {
      localStorage.setItem("mutual_current_user", JSON.stringify(usr));
    } else {
      localStorage.removeItem("mutual_current_user");
    }
  };

  const addUser = (newUsr: Omit<AppUser, "id">) => {
    const created: AppUser = {
      ...newUsr,
      id: "usr_" + Date.now()
    };
    const updated = [...users, created];
    setUsers(updated);
    localStorage.setItem("mutual_users", JSON.stringify(updated));

    if (supabaseEnabled) {
      dbSaveUser(created).catch(err => console.error("Supabase Save User Error:", err));
    }
  };

  const updateUser = (upUsr: AppUser) => {
    const updated = users.map(u => u.id === upUsr.id ? upUsr : u);
    setUsers(updated);
    localStorage.setItem("mutual_users", JSON.stringify(updated));
    if (currentUser && currentUser.id === upUsr.id) {
      setCurrentUserState(upUsr);
      localStorage.setItem("mutual_current_user", JSON.stringify(upUsr));
    }

    if (supabaseEnabled) {
      dbSaveUser(upUsr).catch(err => console.error("Supabase Update User Error:", err));
    }
  };

  const deleteUser = (userId: string) => {
    const updated = users.filter(u => u.id !== userId);
    setUsers(updated);
    localStorage.setItem("mutual_users", JSON.stringify(updated));
    if (currentUser && currentUser.id === userId) {
      const backup = updated[0] || null;
      setCurrentUser(backup);
    }

    if (supabaseEnabled) {
      dbDeleteUser(userId).catch(err => console.error("Supabase Delete User Error:", err));
    }
  };

  const setSupabaseEnabled = async (enabled: boolean): Promise<boolean> => {
    localStorage.setItem("mutual_supabase_enabled", String(enabled));
    setSupabaseEnabledState(enabled);
    if (enabled) {
      setSupabaseStatus("connecting");
      setSupabaseError(null);
      const test = await testSupabaseConnection();
      if (test.success) {
        setSupabaseStatus("connected");
        // Automatically pull values
        await triggerSupabaseDownload();
        return true;
      } else {
        setSupabaseStatus("error");
        setSupabaseError(test.message);
        return false;
      }
    } else {
      setSupabaseStatus("disconnected");
      setSupabaseError(null);
      return true;
    }
  };

  const triggerSupabaseUpload = async () => {
    const dump = {
      currency,
      members,
      campaigns,
      contributions,
      loans,
      assemblies,
      transactions,
      settings,
      users
    };
    return await bulkUploadToSupabase(dump);
  };

  const triggerSupabaseDownload = async () => {
    try {
      setSupabaseStatus("connecting");
      setSupabaseError(null);
      
      const dbMembers = await dbFetchMembers();
      const dbCampaigns = await dbFetchCampaigns();
      const dbContributions = await dbFetchContributions();
      const dbLoans = await dbFetchLoans();
      const dbAssemblies = await dbFetchAssemblies();
      const dbTransactions = await dbFetchTransactions();
      const dbUsers = await dbFetchUsers();
      const dbSettings = await dbFetchSettings();

      if (dbMembers && dbMembers.length > 0) setMembers(dbMembers);
      if (dbCampaigns && dbCampaigns.length > 0) setCampaigns(dbCampaigns);
      if (dbContributions && dbContributions.length > 0) setContributions(dbContributions);
      if (dbLoans && dbLoans.length > 0) setLoans(dbLoans);
      if (dbAssemblies && dbAssemblies.length > 0) setAssemblies(dbAssemblies);
      if (dbTransactions && dbTransactions.length > 0) setTransactions(dbTransactions);
      if (dbUsers && dbUsers.length > 0) setUsers(dbUsers);
      if (dbSettings) setSettings(dbSettings);

      setSupabaseStatus("connected");
      return { success: true };
    } catch (err: any) {
      console.error(err);
      const msg = err.message || "Erreur de téléchargement";
      setSupabaseStatus("error");
      setSupabaseError(msg);
      return { success: false, error: msg };
    }
  };

  return (
    <StateContext.Provider
      value={{
        members,
        campaigns,
        contributions,
        loans,
        assemblies,
        transactions,
        currency,
        setCurrency,
        settings,
        updateSettings,
        users,
        currentUser,
        setCurrentUser,
        addUser,
        updateUser,
        deleteUser,
        addMember,
        updateMember,
        deleteMember,
        addCampaign,
        payContribution,
        addLoan,
        approveLoan,
        rejectLoan,
        repayLoanInstallment,
        addAssembly,
        updateAssembly,
        voteResolution,
        addManualTransaction,
        resetToDefault,
        supabaseEnabled,
        setSupabaseEnabled,
        supabaseStatus,
        supabaseError,
        triggerSupabaseUpload,
        triggerSupabaseDownload,
      }}
    >
      {children}
    </StateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(StateContext);
  if (context === undefined) {
    throw new Error("useAppState must be used within a StateProvider");
  }
  return context;
};
