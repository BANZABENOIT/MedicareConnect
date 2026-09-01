import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { API_BASE_URL, ENDPOINTS } from './endpoints';
import { StockMovementType } from '../types';
import {
  INITIAL_USERS,
  INITIAL_PATIENTS,
  INITIAL_DOCTORS,
  INITIAL_SERVICES,
  INITIAL_APPOINTMENTS,
  INITIAL_CONSULTATIONS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_LAB_CATALOG,
  INITIAL_LAB_REQUESTS,
  INITIAL_MEDICATIONS,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_ACTES,
  INITIAL_INVOICES,
  INITIAL_PAYMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_STATS,
} from './mockInitialData';

// Clés LocalStorage
const STORAGE_KEYS = {
  TOKEN: 'medicare_jwt_token',
  REFRESH_TOKEN: 'medicare_refresh_token',
  BASE_URL: 'medicare_api_base_url',
  USE_LIVE_API: 'medicare_use_live_api',
  DB_PATIENTS: 'medicare_db_patients',
  DB_APPOINTMENTS: 'medicare_db_appointments',
  DB_CONSULTATIONS: 'medicare_db_consultations',
  DB_PRESCRIPTIONS: 'medicare_db_prescriptions',
  DB_LAB_REQUESTS: 'medicare_db_lab_requests',
  DB_MEDICATIONS: 'medicare_db_medications',
  DB_STOCK_MOVEMENTS: 'medicare_db_stock_movements',
  DB_INVOICES: 'medicare_db_invoices',
  DB_PAYMENTS: 'medicare_db_payments',
  DB_USERS: 'medicare_db_users',
  DB_AUDIT_LOGS: 'medicare_db_audit_logs',
};

// Initialisation du stockage local persistant
function getStoredOrInit<T>(key: string, defaultData: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) {
      localStorage.setItem(key, JSON.stringify(defaultData));
      return defaultData;
    }
    return JSON.parse(item) as T;
  } catch {
    return defaultData;
  }
}

export function saveStored<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Erreur d'écriture localStorage pour ${key}:`, e);
  }
}

// Instance Axios configurée pour Django REST Framework
export const apiClient: AxiosInstance = axios.create({
  baseURL: localStorage.getItem(STORAGE_KEYS.BASE_URL) || API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 10000,
});

// Intercepteur pour injecter le token JWT
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Helper pour gérer le mode d'intégration
export const getApiConfig = () => {
  return {
    baseUrl: localStorage.getItem(STORAGE_KEYS.BASE_URL) || API_BASE_URL,
    useLiveApi: localStorage.getItem(STORAGE_KEYS.USE_LIVE_API) === 'true',
    token: localStorage.getItem(STORAGE_KEYS.TOKEN),
  };
};

export const setApiConfig = (baseUrl: string, useLiveApi: boolean) => {
  localStorage.setItem(STORAGE_KEYS.BASE_URL, baseUrl);
  localStorage.setItem(STORAGE_KEYS.USE_LIVE_API, String(useLiveApi));
  apiClient.defaults.baseURL = baseUrl;
};

export const setAuthToken = (token: string, refreshToken?: string) => {
  localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  if (refreshToken) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  }
};

export const clearAuthToken = () => {
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
};

// ==========================================
// DRF ASYNC MOCK ADAPTER
// Permet une exécution complète et fluide en attendant le backend Django
// ==========================================

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockBackend = {
  // 1. Authentification
  login: async (email: string, role?: string) => {
    await delay(150);
    const users = getStoredOrInit(STORAGE_KEYS.DB_USERS, INITIAL_USERS);
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ||
                  (role ? users.find((u) => u.role === role) : users[0]);

    if (!found) {
      throw new Error('Identifiants invalides ou utilisateur non trouvé');
    }

    const token = `mock-jwt-header.${btoa(JSON.stringify({ user_id: found.id, role: found.role }))}.mock-signature`;
    setAuthToken(token);
    return {
      access: token,
      refresh: 'mock-refresh-token-xyz-123',
      user: found,
    };
  },

  // 2. Patients
  getPatients: async (search = '') => {
    await delay();
    let patients = getStoredOrInit(STORAGE_KEYS.DB_PATIENTS, INITIAL_PATIENTS);
    if (search.trim()) {
      const q = search.toLowerCase();
      patients = patients.filter(
        (p) =>
          p.nom.toLowerCase().includes(q) ||
          p.prenom.toLowerCase().includes(q) ||
          p.numero.toLowerCase().includes(q) ||
          p.telephone.includes(q)
      );
    }
    return patients;
  },

  getPatientById: async (id: string) => {
    await delay();
    const patients = getStoredOrInit(STORAGE_KEYS.DB_PATIENTS, INITIAL_PATIENTS);
    const patient = patients.find((p) => p.id === id || p.numero === id);
    if (!patient) throw new Error('Patient introuvable');
    return patient;
  },

  createPatient: async (data: Partial<typeof INITIAL_PATIENTS[0]>) => {
    await delay();
    const patients = getStoredOrInit(STORAGE_KEYS.DB_PATIENTS, INITIAL_PATIENTS);
    const count = patients.length + 1;
    const pad = String(count).padStart(4, '0');
    const newPatient = {
      ...data,
      id: `PAT-${Date.now().toString().slice(-4)}`,
      numero: `PAT-2026-${pad}`,
      statut: 'ACTIF' as const,
      date_enregistrement: new Date().toISOString().split('T')[0],
    };
    const updated = [newPatient, ...patients];
    saveStored(STORAGE_KEYS.DB_PATIENTS, updated);
    return newPatient;
  },

  updatePatient: async (id: string, data: Partial<typeof INITIAL_PATIENTS[0]>) => {
    await delay();
    const patients = getStoredOrInit(STORAGE_KEYS.DB_PATIENTS, INITIAL_PATIENTS);
    const index = patients.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Patient introuvable');
    const updatedPatient = { ...patients[index], ...data };
    patients[index] = updatedPatient;
    saveStored(STORAGE_KEYS.DB_PATIENTS, patients);
    return updatedPatient;
  },

  // 3. Médecins & Services
  getDoctors: async () => {
    await delay();
    return INITIAL_DOCTORS;
  },
  getServices: async () => {
    await delay();
    return INITIAL_SERVICES;
  },

  // 4. Rendez-vous
  getAppointments: async (dateFilter?: string) => {
    await delay();
    let appointments = getStoredOrInit(STORAGE_KEYS.DB_APPOINTMENTS, INITIAL_APPOINTMENTS);
    if (dateFilter) {
      appointments = appointments.filter((a) => a.date === dateFilter);
    }
    return appointments;
  },

  createAppointment: async (data: Partial<typeof INITIAL_APPOINTMENTS[0]>) => {
    await delay();
    const appointments = getStoredOrInit(STORAGE_KEYS.DB_APPOINTMENTS, INITIAL_APPOINTMENTS);
    const count = appointments.length + 1;
    const newApt = {
      ...data,
      id: `APT-2026-${String(count).padStart(3, '0')}`,
      statut: data.statut || ('PROGRAMME' as const),
      priorite: data.priorite || ('NORMALE' as const),
    };
    const updated = [newApt, ...appointments];
    saveStored(STORAGE_KEYS.DB_APPOINTMENTS, updated);
    return newApt;
  },

  updateAppointmentStatus: async (id: string, statut: typeof INITIAL_APPOINTMENTS[0]['statut']) => {
    await delay();
    const appointments = getStoredOrInit(STORAGE_KEYS.DB_APPOINTMENTS, INITIAL_APPOINTMENTS);
    const index = appointments.findIndex((a) => a.id === id);
    if (index === -1) throw new Error('Rendez-vous introuvable');
    appointments[index].statut = statut;
    saveStored(STORAGE_KEYS.DB_APPOINTMENTS, appointments);
    return appointments[index];
  },

  // 5. Consultations
  getConsultations: async (patientId?: string) => {
    await delay();
    let consultations = getStoredOrInit(STORAGE_KEYS.DB_CONSULTATIONS, INITIAL_CONSULTATIONS);
    if (patientId) {
      consultations = consultations.filter((c) => c.patientId === patientId);
    }
    return consultations;
  },

  createConsultation: async (data: Partial<typeof INITIAL_CONSULTATIONS[0]>) => {
    await delay();
    const consultations = getStoredOrInit(STORAGE_KEYS.DB_CONSULTATIONS, INITIAL_CONSULTATIONS);
    const newConsultation = {
      ...data,
      id: `CNS-2026-${String(consultations.length + 82).padStart(4, '0')}`,
      date: new Date().toISOString().split('T')[0],
      heure: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      statut: 'CLOTUREE' as const,
    };
    const updated = [newConsultation, ...consultations];
    saveStored(STORAGE_KEYS.DB_CONSULTATIONS, updated);
    return newConsultation;
  },

  // 6. Prescriptions
  getPrescriptions: async () => {
    await delay();
    return getStoredOrInit(STORAGE_KEYS.DB_PRESCRIPTIONS, INITIAL_PRESCRIPTIONS);
  },

  createPrescription: async (data: Partial<typeof INITIAL_PRESCRIPTIONS[0]>) => {
    await delay();
    const prescriptions = getStoredOrInit(STORAGE_KEYS.DB_PRESCRIPTIONS, INITIAL_PRESCRIPTIONS);
    const num = `ORD-2026-${String(prescriptions.length + 129).padStart(4, '0')}`;
    const newPrescription = {
      ...data,
      id: num,
      numero: num,
      date: new Date().toISOString().split('T')[0],
      statut: 'VALIDEE' as const,
    };
    const updated = [newPrescription, ...prescriptions];
    saveStored(STORAGE_KEYS.DB_PRESCRIPTIONS, updated);
    return newPrescription;
  },

  updatePrescriptionStatus: async (id: string, statut: typeof INITIAL_PRESCRIPTIONS[0]['statut']) => {
    await delay();
    const prescriptions = getStoredOrInit(STORAGE_KEYS.DB_PRESCRIPTIONS, INITIAL_PRESCRIPTIONS);
    const index = prescriptions.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Prescription introuvable');
    prescriptions[index].statut = statut;
    saveStored(STORAGE_KEYS.DB_PRESCRIPTIONS, prescriptions);
    return prescriptions[index];
  },

  // 7. Laboratoire
  getLabCatalog: async () => {
    await delay();
    return INITIAL_LAB_CATALOG;
  },

  getLabRequests: async () => {
    await delay();
    return getStoredOrInit(STORAGE_KEYS.DB_LAB_REQUESTS, INITIAL_LAB_REQUESTS);
  },

  createLabRequest: async (data: Partial<typeof INITIAL_LAB_REQUESTS[0]>) => {
    await delay();
    const requests = getStoredOrInit(STORAGE_KEYS.DB_LAB_REQUESTS, INITIAL_LAB_REQUESTS);
    const num = `LAB-2026-${String(requests.length + 95).padStart(4, '0')}`;
    const newRequest = {
      ...data,
      id: num,
      numero: num,
      date_demande: new Date().toISOString().split('T')[0],
      statut: 'DEMANDEE' as const,
      priorite: data.priorite || ('NORMALE' as const),
    };
    const updated = [newRequest, ...requests];
    saveStored(STORAGE_KEYS.DB_LAB_REQUESTS, updated);
    return newRequest;
  },

  updateLabStatusAndResults: async (
    id: string,
    updates: Partial<typeof INITIAL_LAB_REQUESTS[0]>
  ) => {
    await delay();
    const requests = getStoredOrInit(STORAGE_KEYS.DB_LAB_REQUESTS, INITIAL_LAB_REQUESTS);
    const index = requests.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('Demande de laboratoire introuvable');
    requests[index] = { ...requests[index], ...updates };
    saveStored(STORAGE_KEYS.DB_LAB_REQUESTS, requests);
    return requests[index];
  },

  // 8. Pharmacie
  getMedications: async () => {
    await delay();
    return getStoredOrInit(STORAGE_KEYS.DB_MEDICATIONS, INITIAL_MEDICATIONS);
  },

  getStockMovements: async () => {
    await delay();
    return getStoredOrInit(STORAGE_KEYS.DB_STOCK_MOVEMENTS, INITIAL_STOCK_MOVEMENTS);
  },

  createMedication: async (data: Partial<typeof INITIAL_MEDICATIONS[0]>) => {
    await delay();
    const meds = getStoredOrInit(STORAGE_KEYS.DB_MEDICATIONS, INITIAL_MEDICATIONS);
    const newMed = {
      ...data,
      id: `MED-${Date.now().toString().slice(-4)}`,
      statut: (data.quantite_stock || 0) > (data.seuil_alerte || 10) ? ('DISPONIBLE' as const) : ('STOCK_FAIBLE' as const),
    };
    const updated = [newMed, ...meds];
    saveStored(STORAGE_KEYS.DB_MEDICATIONS, updated);
    return newMed;
  },

  addStockMovement: async (
    medicationId: string,
    type: StockMovementType,
    quantite: number,
    motif: string,
    userName: string
  ) => {
    await delay();
    const meds = getStoredOrInit(STORAGE_KEYS.DB_MEDICATIONS, INITIAL_MEDICATIONS);
    const movements = getStoredOrInit(STORAGE_KEYS.DB_STOCK_MOVEMENTS, INITIAL_STOCK_MOVEMENTS);
    const medIndex = meds.findIndex((m) => m.id === medicationId);
    if (medIndex === -1) throw new Error('Médicament non trouvé');

    const med = meds[medIndex];
    let newQty = med.quantite_stock;
    if (type === 'ENTREE') newQty += quantite;
    else newQty -= quantite;

    if (newQty < 0) newQty = 0;

    let newStatus = med.statut;
    if (newQty === 0) newStatus = 'RUPTURE';
    else if (newQty <= med.seuil_alerte) newStatus = 'STOCK_FAIBLE';
    else newStatus = 'DISPONIBLE';

    meds[medIndex] = {
      ...med,
      quantite_stock: newQty,
      statut: newStatus,
    };
    saveStored(STORAGE_KEYS.DB_MEDICATIONS, meds);

    const newMvt = {
      id: `MVT-2026-${String(movements.length + 5).padStart(3, '0')}`,
      medicationId,
      medicamentNom: med.nom,
      type,
      quantite,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      utilisateurNom: userName,
      motif,
    };
    const updatedMovements = [newMvt, ...movements];
    saveStored(STORAGE_KEYS.DB_STOCK_MOVEMENTS, updatedMovements);

    return { medication: meds[medIndex], movement: newMvt };
  },

  // 9. Facturation & Paiements
  getInvoices: async () => {
    await delay();
    return getStoredOrInit(STORAGE_KEYS.DB_INVOICES, INITIAL_INVOICES);
  },

  getActesCatalog: async () => {
    await delay();
    return INITIAL_ACTES;
  },

  createInvoice: async (data: Partial<typeof INITIAL_INVOICES[0]>) => {
    await delay();
    const invoices = getStoredOrInit(STORAGE_KEYS.DB_INVOICES, INITIAL_INVOICES);
    const num = `FAC-2026-${String(invoices.length + 515).padStart(4, '0')}`;
    const newInvoice = {
      ...data,
      id: num,
      numero: num,
      date_emission: new Date().toISOString().split('T')[0],
      date_echeance: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0],
      montant_regle: 0,
      reste_a_payer: data.montant_patient || 0,
      statut: 'IMPAYEE' as const,
    };
    const updated = [newInvoice, ...invoices];
    saveStored(STORAGE_KEYS.DB_INVOICES, updated);
    return newInvoice;
  },

  getPayments: async () => {
    await delay();
    return getStoredOrInit(STORAGE_KEYS.DB_PAYMENTS, INITIAL_PAYMENTS);
  },

  recordPayment: async (
    factureId: string,
    montant: number,
    modePaiement: typeof INITIAL_PAYMENTS[0]['mode_paiement'],
    referenceTransaction: string,
    caissierName: string
  ) => {
    await delay();
    const invoices = getStoredOrInit(STORAGE_KEYS.DB_INVOICES, INITIAL_INVOICES);
    const payments = getStoredOrInit(STORAGE_KEYS.DB_PAYMENTS, INITIAL_PAYMENTS);

    const invIndex = invoices.findIndex((i) => i.id === factureId);
    if (invIndex === -1) throw new Error('Facture introuvable');

    const inv = invoices[invIndex];
    const newRegle = (inv.montant_regle || 0) + montant;
    const newReste = Math.max(0, inv.montant_patient - newRegle);
    const newStatus = newReste === 0 ? 'PAYEE' : 'PARTIELLEMENT_PAYEE';

    invoices[invIndex] = {
      ...inv,
      montant_regle: newRegle,
      reste_a_payer: newReste,
      statut: newStatus,
    };
    saveStored(STORAGE_KEYS.DB_INVOICES, invoices);

    const newPayment = {
      id: `PAY-2026-${String(payments.length + 923).padStart(4, '0')}`,
      recu_numero: `REC-2026-${String(payments.length + 923).padStart(4, '0')}`,
      factureId: inv.id,
      factureNumero: inv.numero,
      patientId: inv.patientId,
      patientNom: inv.patientNom,
      montant,
      mode_paiement: modePaiement,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      reference_transaction: referenceTransaction,
      caissierId: 'USR-007',
      caissierNom: caissierName,
    };

    const updatedPayments = [newPayment, ...payments];
    saveStored(STORAGE_KEYS.DB_PAYMENTS, updatedPayments);

    return { invoice: invoices[invIndex], payment: newPayment };
  },

  // 10. Dashboard & Audit
  getDashboardStats: async () => {
    await delay();
    return INITIAL_STATS;
  },

  getAuditLogs: async () => {
    await delay();
    return getStoredOrInit(STORAGE_KEYS.DB_AUDIT_LOGS, INITIAL_AUDIT_LOGS);
  },

  addAuditLog: async (action: string, ressource: string, details: string, user: { id: string; nom: string; role: any }) => {
    const logs = getStoredOrInit(STORAGE_KEYS.DB_AUDIT_LOGS, INITIAL_AUDIT_LOGS);
    const newLog = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      userId: user.id,
      userNom: user.nom,
      userRole: user.role,
      action,
      ressource,
      details,
      ip_address: '127.0.0.1 (Session Client)',
    };
    saveStored(STORAGE_KEYS.DB_AUDIT_LOGS, [newLog, ...logs]);
  },
};
