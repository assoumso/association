/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Member {
  id: string;
  matricule: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  joinDate: string;
  category: "ACTIF" | "SYMPATHISANT" | "HONNEUR";
  status: "A_JOUR" | "EN_RETARD" | "SUSPENDU";
  address: string;
  photoUrl?: string;
}

export type ContributionCampaignType = "HEBDOMADAIRE" | "MENSUELLE" | "ANNUELLE" | "EXCEPTIONNELLE";

export interface ContributionCampaign {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  type: ContributionCampaignType;
  createdAt: string;
}

export interface MemberContribution {
  id: string;
  campaignId: string;
  memberId: string;
  amountPaid: number;
  status: "PAYE" | "NON_PAYE" | "PARTIEL";
  datePaid?: string;
}

export interface LoanRepayment {
  id: string;
  dueDate: string;
  amountDue: number;
  amountPaid: number;
  status: "PAYE" | "NON_PAYE" | "RETARD";
  datePaid?: string;
}

export interface Loan {
  id: string;
  memberId: string;
  amount: number;
  rate: number; // in percent e.g., 2 for 2%
  durationMonths: number;
  startDate: string;
  purpose: string;
  status: "EN_ATTENTE" | "APPROUVE" | "REJETE" | "EN_COURS" | "SOLDE";
  repayments: LoanRepayment[];
}

export interface Resolution {
  id: string;
  title: string;
  description: string;
  result: "ADOPTEE" | "REJETEE" | "EN_VOTE";
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
}

export interface Assembly {
  id: string;
  title: string;
  type: "ORDINAIRE" | "EXTRAORDINAIRE";
  date: string;
  location: string;
  status: "PREVUE" | "EN_COURS" | "TERMINEE";
  agenda: string[];
  minutes?: string; // PV
  attendees: string[]; // member IDs present
  resolutions: Resolution[];
}

export type TransactionType = "RECETTE" | "DEPENSE";
export type TransactionCategory =
  | "COTISATION"
  | "REMBOURSEMENT_PRET"
  | "DEBOURSEMENT_PRET"
  | "DON"
  | "OPERATIONS"
  | "EVENEMENT"
  | "AUTRE";

export interface Transaction {
  id: string;
  date: string;
  description: string;
  type: TransactionType;
  category: TransactionCategory;
  amount: number;
  referenceId?: string; // loanId or campaignId or memberId
}

export interface AssociationSettings {
  name: string;
  shortName: string;
  registrationNumber: string;
  address: string;
  email: string;
  phone: string;
  bankRib: string;
  presidentName: string;
  treasurerName: string;
  defaultLoanRate: number;
  defaultLoanDuration: number;
  defaultContributionAmount: number;
  alertEmailTemplate: string;
  alertWhatsAppTemplate: string;
  logoUrl?: string;
}

export type UserRole = "ADMIN" | "PRESIDENT" | "TRESORIER" | "SECRETAIRE" | "MEMBRE";

export interface AppUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  associatedMemberId?: string;
  isActive: boolean;
}

