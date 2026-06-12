/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Member, ContributionCampaign, MemberContribution, Loan, Assembly, Transaction } from "../types";

export const initialMembers: Member[] = [
  {
    id: "mem_1",
    matricule: "MEM-2024-001",
    firstName: "Amadou",
    lastName: "Diallo",
    email: "a.diallo@email.com",
    phone: "+33 6 12 34 56 78",
    joinDate: "2024-01-15",
    category: "ACTIF",
    status: "A_JOUR",
    address: "15 Rue de la Solidarité, Paris",
  },
  {
    id: "mem_2",
    matricule: "MEM-2024-014",
    firstName: "Marie-Claire",
    lastName: "Dubois",
    email: "mc.dubois@email.com",
    phone: "+33 6 98 76 54 32",
    joinDate: "2024-03-20",
    category: "ACTIF",
    status: "A_JOUR",
    address: "42 Boulevard de l'Entraide, Lyon",
  },
  {
    id: "mem_3",
    matricule: "MEM-2025-004",
    firstName: "Kofi",
    lastName: "Mensah",
    email: "k.mensah@email.com",
    phone: "+225 07 45 89 12",
    joinDate: "2025-02-10",
    category: "SYMPATHISANT",
    status: "EN_RETARD",
    address: "Avenue Houphouët-Boigny, Abidjan",
  },
  {
    id: "mem_4",
    matricule: "MEM-2023-002",
    firstName: "Fatoumata",
    lastName: "Bamba",
    email: "f.bamba@email.com",
    phone: "+221 77 123 45 67",
    joinDate: "2023-11-05",
    category: "HONNEUR",
    status: "A_JOUR",
    address: "Plateau Sud, Dakar",
  },
  {
    id: "mem_5",
    matricule: "MEM-2024-089",
    firstName: "Jean-Pierre",
    lastName: "Dupont",
    email: "jp.dupont@email.com",
    phone: "+33 7 45 61 23 89",
    joinDate: "2024-08-11",
    category: "ACTIF",
    status: "SUSPENDU",
    address: "8 Place de la République, Lille",
  },
  {
    id: "mem_6",
    matricule: "MEM-2025-012",
    firstName: "Sarah",
    lastName: "Alami",
    email: "s.alami@email.com",
    phone: "+212 6 61 23 45 67",
    joinDate: "2025-01-20",
    category: "ACTIF",
    status: "A_JOUR",
    address: "Quartier Gauthier, Casablanca",
  },
  {
    id: "mem_7",
    matricule: "MEM-2025-055",
    firstName: "Chantal",
    lastName: "Lawson",
    email: "c.lawson@email.com",
    phone: "+228 90 12 34 56",
    joinDate: "2025-04-01",
    category: "ACTIF",
    status: "EN_RETARD",
    address: "Avenue de la Paix, Lomé",
  }
];

export const initialCampaigns: ContributionCampaign[] = [
  {
    id: "camp_1",
    title: "Cotisation Annuelle de Base 2026",
    amount: 100,
    dueDate: "2026-03-31",
    type: "ANNUELLE",
    createdAt: "2026-01-05"
  },
  {
    id: "camp_2",
    title: "Fonds d'Entraide mensuel - Mai 2026",
    amount: 15,
    dueDate: "2026-05-31",
    type: "MENSUELLE",
    createdAt: "2026-05-01"
  },
  {
    id: "camp_3",
    title: "Fonds d'Entraide mensuel - Juin 2026",
    amount: 15,
    dueDate: "2026-06-30",
    type: "MENSUELLE",
    createdAt: "2026-06-01"
  },
  {
    id: "camp_4",
    title: "Solidarité Sinistre - Urgence Khaly",
    amount: 50,
    dueDate: "2026-06-20",
    type: "EXCEPTIONNELLE",
    createdAt: "2026-05-25"
  },
  {
    id: "camp_5",
    title: "Caisse Mutuelle Hebd. - Semaine 24",
    amount: 10,
    dueDate: "2026-06-18",
    type: "HEBDOMADAIRE",
    createdAt: "2026-06-11"
  }
];

export const initialMemberContributions: MemberContribution[] = [
  // Campaign 5 - Weekly
  { id: "contr_5_1", campaignId: "camp_5", memberId: "mem_1", amountPaid: 10, status: "PAYE", datePaid: "2026-06-11" },
  { id: "contr_5_2", campaignId: "camp_5", memberId: "mem_2", amountPaid: 10, status: "PAYE", datePaid: "2026-06-11" },
  { id: "contr_5_3", campaignId: "camp_5", memberId: "mem_3", amountPaid: 0, status: "NON_PAYE" },
  { id: "contr_5_4", campaignId: "camp_5", memberId: "mem_4", amountPaid: 10, status: "PAYE", datePaid: "2026-06-11" },
  { id: "contr_5_5", campaignId: "camp_5", memberId: "mem_5", amountPaid: 0, status: "NON_PAYE" },
  { id: "contr_5_6", campaignId: "camp_5", memberId: "mem_6", amountPaid: 0, status: "NON_PAYE" },
  { id: "contr_5_7", campaignId: "camp_5", memberId: "mem_7", amountPaid: 0, status: "NON_PAYE" },

  // Campaign 1 - Annual
  { id: "contr_1_1", campaignId: "camp_1", memberId: "mem_1", amountPaid: 100, status: "PAYE", datePaid: "2026-02-15" },
  { id: "contr_1_2", campaignId: "camp_1", memberId: "mem_2", amountPaid: 100, status: "PAYE", datePaid: "2026-03-01" },
  { id: "contr_1_3", campaignId: "camp_1", memberId: "mem_3", amountPaid: 0, status: "NON_PAYE" },
  { id: "contr_1_4", campaignId: "camp_1", memberId: "mem_4", amountPaid: 100, status: "PAYE", datePaid: "2026-01-20" },
  { id: "contr_1_5", campaignId: "camp_1", memberId: "mem_5", amountPaid: 0, status: "NON_PAYE" },
  { id: "contr_1_6", campaignId: "camp_1", memberId: "mem_6", amountPaid: 100, status: "PAYE", datePaid: "2026-03-10" },
  { id: "contr_1_7", campaignId: "camp_1", memberId: "mem_7", amountPaid: 50, status: "PARTIEL", datePaid: "2026-03-25" },

  // Campaign 2 - May
  { id: "contr_2_1", campaignId: "camp_2", memberId: "mem_1", amountPaid: 15, status: "PAYE", datePaid: "2026-05-10" },
  { id: "contr_2_2", campaignId: "camp_2", memberId: "mem_2", amountPaid: 15, status: "PAYE", datePaid: "2026-05-12" },
  { id: "contr_2_3", campaignId: "camp_2", memberId: "mem_3", amountPaid: 0, status: "NON_PAYE" },
  { id: "contr_2_4", campaignId: "camp_2", memberId: "mem_4", amountPaid: 15, status: "PAYE", datePaid: "2026-05-02" },
  { id: "contr_2_5", campaignId: "camp_2", memberId: "mem_5", amountPaid: 0, status: "NON_PAYE" },
  { id: "contr_2_6", campaignId: "camp_2", memberId: "mem_6", amountPaid: 15, status: "PAYE", datePaid: "2026-05-15" },
  { id: "contr_2_7", campaignId: "camp_2", memberId: "mem_7", amountPaid: 0, status: "NON_PAYE" },

  // Campaign 3 - June (current month)
  { id: "contr_3_1", campaignId: "camp_3", memberId: "mem_1", amountPaid: 15, status: "PAYE", datePaid: "2026-06-02" },
  { id: "contr_3_2", campaignId: "camp_3", memberId: "mem_2", amountPaid: 15, status: "PAYE", datePaid: "2026-06-05" },
  { id: "contr_3_3", campaignId: "camp_3", memberId: "mem_3", amountPaid: 0, status: "NON_PAYE" },
  { id: "contr_3_4", campaignId: "camp_3", memberId: "mem_4", amountPaid: 15, status: "PAYE", datePaid: "2026-06-01" },
  { id: "contr_3_5", campaignId: "camp_3", memberId: "mem_5", amountPaid: 0, status: "NON_PAYE" },
  { id: "contr_3_6", campaignId: "camp_3", memberId: "mem_6", amountPaid: 0, status: "NON_PAYE" },
  { id: "contr_3_7", campaignId: "camp_3", memberId: "mem_7", amountPaid: 0, status: "NON_PAYE" },

  // Campaign 4 - Emergency Exceptionnelle
  { id: "contr_4_1", campaignId: "camp_4", memberId: "mem_1", amountPaid: 50, status: "PAYE", datePaid: "2026-05-28" },
  { id: "contr_4_2", campaignId: "camp_4", memberId: "mem_2", amountPaid: 50, status: "PAYE", datePaid: "2026-05-30" },
  { id: "contr_4_3", campaignId: "camp_4", memberId: "mem_3", amountPaid: 0, status: "NON_PAYE" },
  { id: "contr_4_4", campaignId: "camp_4", memberId: "mem_4", amountPaid: 50, status: "PAYE", datePaid: "2026-05-26" },
  { id: "contr_4_5", campaignId: "camp_4", memberId: "mem_5", amountPaid: 0, status: "NON_PAYE" },
  { id: "contr_4_6", campaignId: "camp_4", memberId: "mem_6", amountPaid: 50, status: "PAYE", datePaid: "2026-06-01" },
  { id: "contr_4_7", campaignId: "camp_4", memberId: "mem_7", amountPaid: 0, status: "NON_PAYE" }
];

export const initialLoans: Loan[] = [
  {
    id: "loan_1",
    memberId: "mem_2", // Marie-Claire Dubois
    amount: 1200,
    rate: 2, // 2% intéret
    durationMonths: 6,
    startDate: "2026-01-10",
    purpose: "Achat de matériel professionnel - commerce",
    status: "EN_COURS",
    repayments: [
      { id: "rep_1_1", dueDate: "2026-02-10", amountDue: 220, amountPaid: 220, status: "PAYE", datePaid: "2026-02-09" },
      { id: "rep_1_2", dueDate: "2026-03-10", amountDue: 220, amountPaid: 220, status: "PAYE", datePaid: "2026-03-08" },
      { id: "rep_1_3", dueDate: "2026-04-10", amountDue: 220, amountPaid: 220, status: "PAYE", datePaid: "2026-04-10" },
      { id: "rep_1_4", dueDate: "2026-05-10", amountDue: 220, amountPaid: 220, status: "PAYE", datePaid: "2026-05-10" },
      { id: "rep_1_5", dueDate: "2026-06-10", amountDue: 220, amountPaid: 220, status: "PAYE", datePaid: "2026-06-09" },
      { id: "rep_1_6", dueDate: "2026-07-10", amountDue: 220, amountPaid: 0, status: "NON_PAYE" }
    ]
  },
  {
    id: "loan_2",
    memberId: "mem_7", // Chantal Lawson
    amount: 800,
    rate: 3,
    durationMonths: 4,
    startDate: "2026-04-15",
    purpose: "Frais scolaires universitaires des enfants",
    status: "EN_COURS",
    repayments: [
      { id: "rep_2_1", dueDate: "2026-05-15", amountDue: 215, amountPaid: 215, status: "PAYE", datePaid: "2026-05-14" },
      { id: "rep_2_2", dueDate: "2026-06-15", amountDue: 215, amountPaid: 0, status: "RETARD" }, // Impayé en retard
      { id: "rep_2_3", dueDate: "2026-07-15", amountDue: 215, amountPaid: 0, status: "NON_PAYE" },
      { id: "rep_2_4", dueDate: "2026-08-15", amountDue: 215, amountPaid: 0, status: "NON_PAYE" }
    ]
  },
  {
    id: "loan_3",
    memberId: "mem_3", // Kofi Mensah
    amount: 1500,
    rate: 2.5,
    durationMonths: 12,
    startDate: "2026-06-11",
    purpose: "Fonds de commerce de détail",
    status: "EN_ATTENTE",
    repayments: [] // generated on approval
  }
];

export const initialAssemblies: Assembly[] = [
  {
    id: "ass_1",
    title: "Assemblée Générale Ordinaire - Clôture exercice",
    type: "ORDINAIRE",
    date: "2026-01-18",
    location: "Salle des fêtes municipale, Paris",
    status: "TERMINEE",
    agenda: [
      "Bilan moral et financier de l'exercice écoulé",
      "Élection des membres du bureau de contrôle",
      "Définition du taux d'intérêt des prêts d'entraide",
      "Planification des événements caritatifs de l'année"
    ],
    minutes: "L'assemblée a débuté à 14h30 sous la présidence de Bamba Fatoumata. Quorum atteint avec 16 membres présents ou représentés. Le trésorier a exposé le bilan comptable annuel affichant un excédent de 2 450 €. La résolution sur l'élection de Sarah Alami comme Secrétaire Adjointe a été adoptée. Il a été convenu de maintenir le taux d'intérêt de solidarité à un taux préférentiel de 2% pour stimuler les projets communautaires des membres l'an prochain.",
    attendees: ["mem_1", "mem_2", "mem_4", "mem_6"], // real ids
    resolutions: [
      {
        id: "res_1_1",
        title: "Approbation du budget annuel et financier",
        description: "Quitus de la gestion comptable accordé au bureau exécutif avec approbation du solde.",
        result: "ADOPTEE",
        votesFor: 15,
        votesAgainst: 1,
        votesAbstain: 0
      },
      {
        id: "res_1_2",
        title: "Élection de Sarah Alami - Secrétaire adjointe",
        description: "Intégration formelle de Mme Sarah Alami dans les organes dirigeants.",
        result: "ADOPTEE",
        votesFor: 16,
        votesAgainst: 0,
        votesAbstain: 0
      }
    ]
  },
  {
    id: "ass_2",
    title: "Assemblée Générale Extraordinaire - Fonds de caisse",
    type: "EXTRAORDINAIRE",
    date: "2026-06-25",
    location: "Visioconférence Zoom",
    status: "PREVUE",
    agenda: [
      "Augmentation du plafond individuel des prêts de secours",
      "Mise en place d'une cotisation exceptionnelle d'investissement"
    ],
    attendees: [],
    resolutions: [
      {
        id: "res_2_1",
        title: "Remplacement du plafond maximal des prêts de 1500€ à 3000€",
        description: "Permettre aux adhérents d'obtenir de meilleurs financements de croissance.",
        result: "EN_VOTE",
        votesFor: 0,
        votesAgainst: 0,
        votesAbstain: 0
      }
    ]
  }
];

export const initialTransactions: Transaction[] = [
  { id: "tx_1", date: "2026-01-05", description: "Solde de trésorerie initial de la Mutuelle", type: "RECETTE", category: "AUTRE", amount: 5000 },
  { id: "tx_2", date: "2026-01-11", description: "Donateur anonyme - Fonds de soutien", type: "RECETTE", category: "DON", amount: 1200 },
  { id: "tx_3", date: "2026-01-12", description: "Déboursement de Prêt - Marie-Claire Dubois (loan_1)", type: "DEPENSE", category: "DEBOURSEMENT_PRET", amount: 1200, referenceId: "loan_1" },
  { id: "tx_4", date: "2026-02-09", description: "Remboursement Prêt Échéance 1 - Marie-Claire Dubois", type: "RECETTE", category: "REMBOURSEMENT_PRET", amount: 220, referenceId: "loan_1" },
  { id: "tx_5", date: "2026-02-15", description: "Cotisation Annuelle reçue - Amadou Diallo", type: "RECETTE", category: "COTISATION", amount: 100, referenceId: "camp_1" },
  { id: "tx_6", date: "2026-02-20", description: "Frais d'organisation AGO Rentrée", type: "DEPENSE", category: "EVENEMENT", amount: 180, referenceId: "ass_1" },
  { id: "tx_7", date: "2026-03-01", description: "Cotisation Annuelle reçue - Marie-Claire Dubois", type: "RECETTE", category: "COTISATION", amount: 100, referenceId: "camp_1" },
  { id: "tx_8", date: "2026-03-08", description: "Remboursement Prêt Échéance 2 - Marie-Claire Dubois", type: "RECETTE", category: "REMBOURSEMENT_PRET", amount: 220, referenceId: "loan_1" },
  { id: "tx_9", date: "2026-03-10", description: "Cotisation Annuelle reçue - Sarah Alami", type: "RECETTE", category: "COTISATION", amount: 100, referenceId: "camp_1" },
  { id: "tx_10", date: "2026-03-25", description: "Cotisation Partielle reçue - Chantal Lawson", type: "RECETTE", category: "COTISATION", amount: 50, referenceId: "camp_1" },
  { id: "tx_11", date: "2026-04-10", description: "Remboursement Prêt Échéance 3 - Marie-Claire Dubois", type: "RECETTE", category: "REMBOURSEMENT_PRET", amount: 220, referenceId: "loan_1" },
  { id: "tx_12", date: "2026-04-15", description: "Déboursement de Prêt - Chantal Lawson (loan_2)", type: "DEPENSE", category: "DEBOURSEMENT_PRET", amount: 800, referenceId: "loan_2" },
  { id: "tx_13", date: "2026-05-10", description: "Remboursement Prêt Échéance 4 - Marie-Claire Dubois", type: "RECETTE", category: "REMBOURSEMENT_PRET", amount: 220, referenceId: "loan_1" },
  { id: "tx_14", date: "2026-05-14", description: "Remboursement Prêt Échéance 1 - Chantal Lawson", type: "RECETTE", category: "REMBOURSEMENT_PRET", amount: 215, referenceId: "loan_2" },
  { id: "tx_15", date: "2026-05-15", description: "Frais bancaires de tenue de compte Q1", type: "DEPENSE", category: "OPERATIONS", amount: 45 },
  { id: "tx_16", date: "2026-06-09", description: "Remboursement Prêt Échéance 5 - Marie-Claire Dubois", type: "RECETTE", category: "REMBOURSEMENT_PRET", amount: 220, referenceId: "loan_1" },
  { id: "tx_17", date: "2026-06-11", description: "Entrée Cotisation Juin - Amadou Diallo", type: "RECETTE", category: "COTISATION", amount: 15, referenceId: "camp_3" }
];
