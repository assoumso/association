import { createClient } from "@supabase/supabase-js";

// Retrieve config from Vite environment variables or default to user's literal values
const SUPABASE_URL = ((import.meta as any).env?.VITE_SUPABASE_URL as string) || "https://rnlxuyjfonjdizdzatyx.supabase.co";
const SUPABASE_ANON_KEY = ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string) || "sb_publishable_6473Ym6x_T5Dc8KpmS1nYg_9NBany5A";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
});

// SQL schema scripts helper for the user to paste directly in Supabase SQL editor
export const SUPABASE_SQL_SCHEMA = `-- 1. Table des Adhérents (Membres)
CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  matricule TEXT UNIQUE NOT NULL,
  gender TEXT,
  phone TEXT,
  email TEXT,
  job TEXT,
  join_date TEXT NOT NULL,
  status TEXT DEFAULT 'A_JOUR',
  address TEXT
);

-- 2. Table des Campagnes de Cotisation
CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  due_date TEXT NOT NULL,
  type TEXT NOT NULL, -- HEBDOMADAIRE, MENSUELLE, ANNUELLE, EXCEPTIONNELLE
  created_at TEXT NOT NULL
);

-- 3. Table des Contributions (Versements des membres)
CREATE TABLE IF NOT EXISTS contributions (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  amount_paid NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL, -- PAYE, PARTIEL, NON_PAYE
  date_paid TEXT
);

-- 4. Table des Prêts
CREATE TABLE IF NOT EXISTS loans (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  rate NUMERIC NOT NULL,
  duration_months INTEGER NOT NULL,
  purpose TEXT,
  status TEXT NOT NULL, -- EN_ATTENTE, EN_COURS, SOLDE, REJETE
  start_date TEXT
);

-- 5. Table des Échéances de Prêt (Remboursements)
CREATE TABLE IF NOT EXISTS loan_repayments (
  id TEXT PRIMARY KEY,
  loan_id TEXT NOT NULL REFERENCES loans(id) ON DELETE CASCADE,
  installment_number INTEGER NOT NULL,
  due_date TEXT NOT NULL,
  amount_due NUMERIC NOT NULL,
  amount_paid NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL, -- PAYE, PARTIEL, NON_PAYE, RETARD
  date_paid TEXT
);

-- 6. Table des Assemblées Générales
CREATE TABLE IF NOT EXISTS assemblies (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT,
  location TEXT,
  type TEXT NOT NULL, -- ORDINAIRE, EXTRAORDINAIRE
  status TEXT NOT NULL, -- PREVUE, REALISEE, ANNULEE
  description TEXT,
  minutes TEXT
);

-- 7. Table des Résolutions d'Assemblées
CREATE TABLE IF NOT EXISTS resolutions (
  id TEXT PRIMARY KEY,
  assembly_id TEXT NOT NULL REFERENCES assemblies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  votes_for INTEGER DEFAULT 0,
  votes_against INTEGER DEFAULT 0,
  votes_abstain INTEGER DEFAULT 0,
  result TEXT DEFAULT 'EN_ATTENTE' -- EN_ATTENTE, ADOPTEE, REJETEE
);

-- 8. Table des Transactions Financières (Grand Livre)
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  description TEXT NOT NULL,
  type TEXT NOT NULL, -- RECETTE, DEPENSE
  category TEXT NOT NULL, -- COTISATION, DEPENSE_FONC, REMBOURSEMENT_PRET, DEBOURSEMENT_PRET, AUTRE
  amount NUMERIC NOT NULL,
  reference_id TEXT
);

-- 9. Table des Paramètres de l'Association
CREATE TABLE IF NOT EXISTS association_settings (
  id TEXT PRIMARY KEY DEFAULT 'current_settings',
  name TEXT NOT NULL,
  short_name TEXT,
  registration_number TEXT,
  address TEXT,
  email TEXT,
  phone TEXT,
  bank_rib TEXT,
  president_name TEXT,
  treasurer_name TEXT,
  default_loan_rate NUMERIC DEFAULT 2,
  default_loan_duration INTEGER DEFAULT 6,
  default_contribution_amount NUMERIC DEFAULT 15000,
  alert_email_template TEXT,
  alert_whatsapp_template TEXT
);

-- 10. Table des Utilisateurs Système
CREATE TABLE IF NOT EXISTS app_users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL, -- ADMIN, PRESIDENT, TRESORIER, SECRETAIRE, MEMBRE
  associated_member_id TEXT,
  is_active BOOLEAN DEFAULT TRUE
);
`;
