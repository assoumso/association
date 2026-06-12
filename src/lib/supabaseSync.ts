import { supabase } from "./supabase";
import { Member, ContributionCampaign, MemberContribution, Loan, Assembly, Transaction, AssociationSettings, AppUser } from "../types";

// Helper to check if a Supabase connection is fully configured and online
export async function testSupabaseConnection(): Promise<{ success: boolean; message: string }> {
  try {
    const { data, error } = await supabase.from("association_settings").select("id").limit(1);
    if (error) {
      if (error.code === "PGRST116" || error.code === "PGRST116" || error.message.includes("relation") || error.message.includes("does not exist")) {
        return {
          success: true,
          message: "Connecté à Supabase ! Cependant, les tables ne sont pas encore créées dans votre base. Utilisez le script SQL en bas de page pour les créer."
        };
      }
      return { success: false, message: `Erreur PostgreSQL : ${error.message} (Code: ${error.code})` };
    }
    return { success: true, message: "Connexion réussie et tables détectées !" };
  } catch (err: any) {
    return { success: false, message: err.message || "Erreur de connexion réseau" };
  }
}

// 1. Members
export async function dbFetchMembers(): Promise<Member[]> {
  const { data, error } = await supabase.from("members").select("*");
  if (error) throw error;
  return (data || []) as Member[];
}

export async function dbSaveMember(member: Member): Promise<void> {
  const { error } = await supabase.from("members").upsert(member);
  if (error) throw error;
}

export async function dbDeleteMember(id: string): Promise<void> {
  const { error } = await supabase.from("members").delete().eq("id", id);
  if (error) throw error;
}

// 2. Campaigns
export async function dbFetchCampaigns(): Promise<ContributionCampaign[]> {
  const { data, error } = await supabase.from("campaigns").select("*");
  if (error) throw error;
  return (data || []) as ContributionCampaign[];
}

export async function dbSaveCampaign(campaign: ContributionCampaign): Promise<void> {
  const { error } = await supabase.from("campaigns").upsert(campaign);
  if (error) throw error;
}

// 3. Contributions
export async function dbFetchContributions(): Promise<MemberContribution[]> {
  const { data, error } = await supabase.from("contributions").select("*");
  if (error) throw error;
  return (data || []) as MemberContribution[];
}

export async function dbSaveContribution(contribution: MemberContribution): Promise<void> {
  const { error } = await supabase.from("contributions").upsert(contribution);
  if (error) throw error;
}

// 4. Loans
export async function dbFetchLoans(): Promise<Loan[]> {
  const { data, error } = await supabase.from("loans").select("*");
  if (error) throw error;
  return (data || []) as Loan[];
}

export async function dbSaveLoan(loan: Loan): Promise<void> {
  const { error } = await supabase.from("loans").upsert(loan);
  if (error) throw error;
}

// 5. Assemblies
export async function dbFetchAssemblies(): Promise<Assembly[]> {
  const { data, error } = await supabase.from("assemblies").select("*");
  if (error) throw error;
  return (data || []) as Assembly[];
}

export async function dbSaveAssembly(assembly: Assembly): Promise<void> {
  const { error } = await supabase.from("assemblies").upsert(assembly);
  if (error) throw error;
}

// 6. Transactions
export async function dbFetchTransactions(): Promise<Transaction[]> {
  const { data, error } = await supabase.from("transactions").select("*");
  if (error) throw error;
  return (data || []) as Transaction[];
}

export async function dbSaveTransaction(transaction: Transaction): Promise<void> {
  const { error } = await supabase.from("transactions").upsert(transaction);
  if (error) throw error;
}

// 7. Settings
export async function dbFetchSettings(): Promise<AssociationSettings | null> {
  const { data, error } = await supabase.from("association_settings").select("*").eq("id", "current_settings").maybeSingle();
  if (error) throw error;
  return data as AssociationSettings | null;
}

export async function dbSaveSettings(settings: AssociationSettings): Promise<void> {
  const { error } = await supabase.from("association_settings").upsert({
    id: "current_settings",
    ...settings
  });
  if (error) throw error;
}

// 8. Users
export async function dbFetchUsers(): Promise<AppUser[]> {
  const { data, error } = await supabase.from("app_users").select("*");
  if (error) throw error;
  return (data || []) as AppUser[];
}

export async function dbSaveUser(user: AppUser): Promise<void> {
  const { error } = await supabase.from("app_users").upsert(user);
  if (error) throw error;
}

export async function dbDeleteUser(id: string): Promise<void> {
  const { error } = await supabase.from("app_users").delete().eq("id", id);
  if (error) throw error;
}

// BULK SEED LOCAL DATA INTO SUPABASE
interface LocalDataDump {
  currency: string;
  members: Member[];
  campaigns: ContributionCampaign[];
  contributions: MemberContribution[];
  loans: Loan[];
  assemblies: Assembly[];
  transactions: Transaction[];
  settings: AssociationSettings;
  users: AppUser[];
}

export async function bulkUploadToSupabase(dump: LocalDataDump): Promise<{ success: boolean; errors: string[] }> {
  const errors: string[] = [];

  const uploadSegment = async (tableName: string, items: any[]) => {
    if (!items || items.length === 0) return;
    try {
      // Small chunking to prevent request limits
      const { error } = await supabase.from(tableName).upsert(items);
      if (error) {
        errors.push(`Erreur table ${tableName} : ${error.message}`);
      }
    } catch (e: any) {
      errors.push(`Erreur inattendue table ${tableName} : ${e.message}`);
    }
  };

  await uploadSegment("members", dump.members);
  await uploadSegment("campaigns", dump.campaigns);
  await uploadSegment("contributions", dump.contributions);
  await uploadSegment("loans", dump.loans);
  await uploadSegment("assemblies", dump.assemblies);
  await uploadSegment("transactions", dump.transactions);
  await uploadSegment("app_users", dump.users);
  
  try {
    const { error } = await supabase.from("association_settings").upsert({
      id: "current_settings",
      ...dump.settings
    });
    if (error) errors.push(`Erreur table association_settings : ${error.message}`);
  } catch (e: any) {
    errors.push(`Erreur inattendue table association_settings : ${e.message}`);
  }

  return {
    success: errors.length === 0,
    errors
  };
}

// EXACT SQL STATEMENTS TO CREATE DYNAMICALLY MATCHED TABLES IN SUPABASE SQL EDITOR
export const SUPABASE_CREATION_SQL = `-- SCRIPT DE CRÉATION DES TABLES POUR SUPABASE (RÉPERTORIÉ AVEC LES MÊMES CHAMPS)
-- Exécutez ce script dans l'Éditeur SQL (SQL Editor) de votre console Supabase.

-- 1. Table des Adhérents (Membres)
CREATE TABLE IF NOT EXISTS members (
  "id" TEXT PRIMARY KEY,
  "matricule" TEXT NOT NULL,
  "firstName" TEXT NOT NULL,
  "lastName" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "joinDate" TEXT NOT NULL,
  "category" TEXT NOT NULL, -- 'ACTIF' | 'SYMPATHISANT' | 'HONNEUR'
  "status" TEXT NOT NULL, -- 'A_JOUR' | 'EN_RETARD' | 'SUSPENDU'
  "address" TEXT NOT NULL
);

-- 2. Table des Campagnes de Cotisation
CREATE TABLE IF NOT EXISTS campaigns (
  "id" TEXT PRIMARY KEY,
  "title" TEXT NOT NULL,
  "amount" NUMERIC NOT NULL,
  "dueDate" TEXT NOT NULL,
  "type" TEXT NOT NULL, -- 'HEBDOMADAIRE' | 'MENSUELLE' | 'ANNUELLE' | 'EXCEPTIONNELLE'
  "createdAt" TEXT NOT NULL
);

-- 3. Table des Contributions (Émargements)
CREATE TABLE IF NOT EXISTS contributions (
  "id" TEXT PRIMARY KEY,
  "campaignId" TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  "memberId" TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  "amountPaid" NUMERIC NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL, -- 'PAYE' | 'NON_PAYE' | 'PARTIEL'
  "datePaid" TEXT
);

-- 4. Table des Prêts d'Entraide
CREATE TABLE IF NOT EXISTS loans (
  "id" TEXT PRIMARY KEY,
  "memberId" TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  "amount" NUMERIC NOT NULL,
  "rate" NUMERIC NOT NULL,
  "durationMonths" INTEGER NOT NULL,
  "startDate" TEXT NOT NULL,
  "purpose" TEXT NOT NULL,
  "status" TEXT NOT NULL, -- 'EN_ATTENTE' | 'APPROUVE' | 'REJETE' | 'EN_COURS' | 'SOLDE'
  "repayments" JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 5. Table des Assemblées Générales et Procès-Verbaux
CREATE TABLE IF NOT EXISTS assemblies (
  "id" TEXT PRIMARY KEY,
  "title" TEXT NOT NULL,
  "type" TEXT NOT NULL, -- 'ORDINAIRE' | 'EXTRAORDINAIRE'
  "date" TEXT NOT NULL,
  "location" TEXT NOT NULL,
  "status" TEXT NOT NULL, -- 'PREVUE' | 'EN_COURS' | 'TERMINEE'
  "agenda" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "minutes" TEXT,
  "attendees" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "resolutions" JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 6. Table du Grand Livre de Comptabilité Analytique
CREATE TABLE IF NOT EXISTS transactions (
  "id" TEXT PRIMARY KEY,
  "date" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "type" TEXT NOT NULL, -- 'RECETTE' | 'DEPENSE'
  "category" TEXT NOT NULL, -- 'COTISATION' | 'REMBOURSEMENT_PRET' | 'DEBOURSEMENT_PRET' | 'DON' | 'OPERATIONS' | 'EVENEMENT' | 'AUTRE'
  "amount" NUMERIC NOT NULL,
  "referenceId" TEXT
);

-- 7. Table des Paramètres de l'Association
CREATE TABLE IF NOT EXISTS association_settings (
  "id" TEXT PRIMARY KEY DEFAULT 'current_settings',
  "name" TEXT NOT NULL,
  "shortName" TEXT NOT NULL,
  "registrationNumber" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "bankRib" TEXT NOT NULL,
  "presidentName" TEXT NOT NULL,
  "treasurerName" TEXT NOT NULL,
  "defaultLoanRate" NUMERIC NOT NULL,
  "defaultLoanDuration" INTEGER NOT NULL,
  "defaultContributionAmount" NUMERIC NOT NULL,
  "alertEmailTemplate" TEXT NOT NULL,
  "alertWhatsAppTemplate" TEXT NOT NULL
);

-- 8. Table des Utilisateurs Système
CREATE TABLE IF NOT EXISTS app_users (
  "id" TEXT PRIMARY KEY,
  "username" TEXT NOT NULL UNIQUE,
  "fullName" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "role" TEXT NOT NULL, -- 'ADMIN' | 'PRESIDENT' | 'TRESORIER' | 'SECRETAIRE' | 'MEMBRE'
  "associatedMemberId" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true
);
`;
