import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Prescription } from '../../types';
import { mockBackend } from '../../api/client';

interface PrescriptionsState {
  items: Prescription[];
  selectedPrescription: Prescription | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: PrescriptionsState = {
  items: [],
  selectedPrescription: null,
  isLoading: false,
  error: null,
};

export const fetchPrescriptions = createAsyncThunk(
  'prescriptions/fetchPrescriptions',
  async (_, { rejectWithValue }) => {
    try {
      return await mockBackend.getPrescriptions();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement prescriptions');
    }
  }
);

export const createPrescription = createAsyncThunk(
  'prescriptions/createPrescription',
  async (data: Partial<Prescription>, { rejectWithValue }) => {
    try {
      return await mockBackend.createPrescription(data);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur création ordonnance');
    }
  }
);

export const updatePrescriptionStatus = createAsyncThunk(
  'prescriptions/updateStatus',
  async (
    { id, status }: { id: string; status: Prescription['statut'] },
    { rejectWithValue }
  ) => {
    try {
      return await mockBackend.updatePrescriptionStatus(id, status);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur mise à jour ordonnance');
    }
  }
);

export const prescriptionsSlice = createSlice({
  name: 'prescriptions',
  initialState,
  reducers: {
    setSelectedPrescription: (state, action: PayloadAction<Prescription | null>) => {
      state.selectedPrescription = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPrescriptions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPrescriptions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchPrescriptions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createPrescription.fulfilled, (state, action) => {
        state.items.unshift(action.payload as Prescription);
        state.selectedPrescription = action.payload as Prescription;
      })
      .addCase(updatePrescriptionStatus.fulfilled, (state, action) => {
        const index = state.items.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload as Prescription;
        }
      });
  },
});

export const { setSelectedPrescription } = prescriptionsSlice.actions;
export default prescriptionsSlice.reducer;
