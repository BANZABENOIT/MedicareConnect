import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Invoice, Payment, ActeCatalogueItem } from '../../types';
import { mockBackend } from '../../api/client';

interface BillingState {
  invoices: Invoice[];
  payments: Payment[];
  actesCatalog: ActeCatalogueItem[];
  selectedInvoice: Invoice | null;
  selectedPayment: Payment | null;
  isLoading: boolean;
  error: string | null;
  statusFilter: string;
}

const initialState: BillingState = {
  invoices: [],
  payments: [],
  actesCatalog: [],
  selectedInvoice: null,
  selectedPayment: null,
  isLoading: false,
  error: null,
  statusFilter: 'ALL',
};

export const fetchInvoices = createAsyncThunk(
  'billing/fetchInvoices',
  async (_, { rejectWithValue }) => {
    try {
      return await mockBackend.getInvoices();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement factures');
    }
  }
);

export const fetchPayments = createAsyncThunk(
  'billing/fetchPayments',
  async (_, { rejectWithValue }) => {
    try {
      return await mockBackend.getPayments();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement paiements');
    }
  }
);

export const fetchActesCatalog = createAsyncThunk(
  'billing/fetchActes',
  async (_, { rejectWithValue }) => {
    try {
      return await mockBackend.getActesCatalog();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur catalogue prestations');
    }
  }
);

export const createInvoice = createAsyncThunk(
  'billing/createInvoice',
  async (data: Partial<Invoice>, { rejectWithValue }) => {
    try {
      return await mockBackend.createInvoice(data);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur création facture');
    }
  }
);

export const recordPayment = createAsyncThunk(
  'billing/recordPayment',
  async (
    payload: {
      factureId: string;
      montant: number;
      modePaiement?: Payment['mode_paiement'];
      mode_paiement?: Payment['mode_paiement'];
      referenceTransaction?: string;
      reference_transaction?: string;
      caissierName?: string;
      caissierNom?: string;
      caissierId?: string;
      patientId?: string;
      patientNom?: string;
      factureNumero?: string;
      notes?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const mode = payload.modePaiement || payload.mode_paiement || 'ESPECES';
      const ref = payload.referenceTransaction || payload.reference_transaction || '';
      const caissier = payload.caissierName || payload.caissierNom || 'Caissier Principal';
      return await mockBackend.recordPayment(
        payload.factureId,
        payload.montant,
        mode,
        ref,
        caissier
      );
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur enregistrement encaissement');
    }
  }
);

export const billingSlice = createSlice({
  name: 'billing',
  initialState,
  reducers: {
    setStatusFilter: (state, action: PayloadAction<string>) => {
      state.statusFilter = action.payload;
    },
    setSelectedInvoice: (state, action: PayloadAction<Invoice | null>) => {
      state.selectedInvoice = action.payload;
    },
    setSelectedPayment: (state, action: PayloadAction<Payment | null>) => {
      state.selectedPayment = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvoices.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchInvoices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.invoices = action.payload;
      })
      .addCase(fetchInvoices.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchPayments.fulfilled, (state, action) => {
        state.payments = action.payload;
      })
      .addCase(fetchActesCatalog.fulfilled, (state, action) => {
        state.actesCatalog = action.payload;
      })
      .addCase(createInvoice.fulfilled, (state, action) => {
        state.invoices.unshift(action.payload as Invoice);
      })
      .addCase(recordPayment.fulfilled, (state, action) => {
        const { invoice, payment } = action.payload;
        const index = state.invoices.findIndex((i) => i.id === invoice.id);
        if (index !== -1) {
          state.invoices[index] = invoice;
        }
        state.payments.unshift(payment);
      });
  },
});

export const { setStatusFilter, setSelectedInvoice, setSelectedPayment } = billingSlice.actions;
export default billingSlice.reducer;
