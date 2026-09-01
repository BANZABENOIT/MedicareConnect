/**
 * Configuration des Endpoints Django REST Framework
 * Modifiez les chemins ici pour correspondre exactement à vos URLs backend Django
 */

// Safely access env var or fallback
const envBaseUrl =
  typeof import.meta !== 'undefined' && (import.meta as any).env
    ? (import.meta as any).env.VITE_API_BASE_URL
    : undefined;

export const API_BASE_URL = envBaseUrl || 'http://localhost:8000';

export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  TIMEOUT: 15000,
  HEADERS: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
};

export const ENDPOINTS = {
  // 6.1 Authentification & Utilisateurs
  AUTH: {
    LOGIN: '/api/auth/login/',
    LOGOUT: '/api/auth/logout/',
    REFRESH: '/api/auth/refresh/',
    PROFILE: '/api/auth/profile/',
    PASSWORD_RESET: '/api/auth/password-reset/',
    USERS: '/api/users/',
    // USER_DETAIL: (id: string) => `/api/users/${id}/`,
    // ME: '/api/auth/me/',
  },

  // 6.2 Gestion des Patients
  PATIENTS: {
    LIST: '/api/patients/',
    LIST_CREATE: '/api/patients/',
    CREATE: '/api/patients/',
    DETAIL: (id: string) => `/api/patients/${id}/`,
    // ARCHIVE: (id: string) => `/api/patients/${id}/archive/`,
    // MEDICAL_FILE: (id: string) => `/api/patients/${id}/medical-file/`,
  },

  // 6.3 Médecins, Personnel et Services
  DOCTORS: {
    LIST: '/api/doctors/',
    LIST_CREATE: '/api/doctors/',
    DETAIL: (id: string) => `/api/doctors/${id}/`,
    // AVAILABILITY: (id: string) => `/api/doctors/${id}/availability/`,
  },
  SERVICES: {
    LIST: '/api/services/',
    LIST_CREATE: '/api/services/',
    DETAIL: (id: string) => `/api/services/${id}/`,
  },

  // 6.4 Rendez-vous
  APPOINTMENTS: {
    LIST: '/api/appointments/',
    LIST_CREATE: '/api/appointments/',
    CREATE: '/api/appointments/',
    DETAIL: (id: string) => `/api/appointments/${id}/`,
    // CHANGE_STATUS: (id: string) => `/api/appointments/${id}/status/`,
    // CHECK_CONFLICTS: '/api/appointments/check-conflicts/',
  },

  // 6.5 Consultations et Dossier Médical
  CONSULTATIONS: {
    LIST: '/api/consultations/',
    LIST_CREATE: '/api/consultations/',
    CREATE: '/api/consultations/',
    DETAIL: (id: string) => `/api/consultations/${id}/`,
    // PATIENT_HISTORY: (patientId: string) => `/api/consultations/?patient_id=${patientId}`,
  },

  // 6.6 Prescriptions
  PRESCRIPTIONS: {
    LIST: '/api/prescriptions/',
    LIST_CREATE: '/api/prescriptions/',
    CREATE: '/api/prescriptions/',
    DETAIL: (id: string) => `/api/prescriptions/${id}/`,
    // PRINT: (id: string) => `/api/prescriptions/${id}/print/`,
    // UPDATE_STATUS: (id: string) => `/api/prescriptions/${id}/status/`,
  },

  // 6.7 Laboratoire
  LABORATORY: {
    // CATALOG: '/api/lab/catalog/',
    // TESTS_CATALOG: '/api/lab/catalog/',
    REQUESTS: '/api/lab/requests/',
    REQUESTS_LIST: '/api/lab/requests/',
    REQUEST_DETAIL: (id: string) => `/api/lab/requests/${id}/`,
    // RESULTS: (requestId: string) => `/api/lab/requests/${requestId}/results/`,
    // VALIDATE: (requestId: string) => `/api/lab/requests/${requestId}/validate/`,
  },

  // 6.8 Pharmacie et Stock
  PHARMACY: {
    MEDICATIONS: '/api/medications/',
    MEDICATIONS_LIST: '/api/medications/',
    MEDICATION_DETAIL: (id: string) => `/api/medications/${id}/`,
    STOCK_MOVEMENTS: '/api/stock/movements/',
    DISPENSE: '/api/stock/dispense/',
    ALERTS: '/api/stock/alerts/',
  },

  // 6.9 Facturation et Paiements
  BILLING: {
    ACTES_CATALOG: '/api/billing/actes/',
    INVOICES: '/api/invoices/',
    INVOICES_LIST: '/api/invoices/',
    INVOICE_DETAIL: (id: string) => `/api/invoices/${id}/`,
    PAYMENTS: '/api/payments/',
    PAYMENTS_LIST: '/api/payments/',
    // RECEIPT: (paymentId: string) => `/api/payments/${paymentId}/receipt/`,
  },

  // 6.10 Dashboard & Rapports
  DASHBOARD: {
    STATS: '/api/dashboard/',
    REPORTS: '/api/reports/',
    AUDIT_LOGS: '/api/audit-logs/',
  },
};

export const API_ENDPOINTS = ENDPOINTS;
