import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Medication, StockMovement, StockMovementType } from '../../types';
import { mockBackend } from '../../api/client';

interface PharmacyState {
  medications: Medication[];
  movements: StockMovement[];
  selectedMedication: Medication | null;
  isLoading: boolean;
  error: string | null;
  searchFilter: string;
}

const initialState: PharmacyState = {
  medications: [],
  movements: [],
  selectedMedication: null,
  isLoading: false,
  error: null,
  searchFilter: '',
};

export const fetchMedications = createAsyncThunk(
  'pharmacy/fetchMedications',
  async (_, { rejectWithValue }) => {
    try {
      return await mockBackend.getMedications();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement médicaments');
    }
  }
);

export const fetchStockMovements = createAsyncThunk(
  'pharmacy/fetchMovements',
  async (_, { rejectWithValue }) => {
    try {
      return await mockBackend.getStockMovements();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement mouvements');
    }
  }
);

export const createMedication = createAsyncThunk(
  'pharmacy/createMedication',
  async (data: Partial<Medication>, { rejectWithValue }) => {
    try {
      return await mockBackend.createMedication(data);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur création médicament');
    }
  }
);

export const addStockMovement = createAsyncThunk(
  'pharmacy/addStockMovement',
  async (
    payload: {
      medicationId?: string;
      medicamentId?: string;
      medicament_nom?: string;
      medicamentNom?: string;
      type: StockMovementType;
      quantite: number;
      motif?: string;
      userName?: string;
      utilisateurNom?: string;
      effectue_par?: string;
      fournisseur?: string;
      cout_total?: number;
      reference_document?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const medId = payload.medicationId || payload.medicamentId || '';
      const user = payload.userName || payload.utilisateurNom || payload.effectue_par || 'Pharmacien';
      const motifText = payload.motif || 'Mouvement de stock';
      return await mockBackend.addStockMovement(
        medId,
        payload.type,
        payload.quantite,
        motifText,
        user
      );
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur mouvement de stock');
    }
  }
);

export const recordStockMovement = addStockMovement;

export const pharmacySlice = createSlice({
  name: 'pharmacy',
  initialState,
  reducers: {
    setSearchFilter: (state, action: PayloadAction<string>) => {
      state.searchFilter = action.payload;
    },
    setSelectedMedication: (state, action: PayloadAction<Medication | null>) => {
      state.selectedMedication = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMedications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMedications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.medications = action.payload;
      })
      .addCase(fetchMedications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchStockMovements.fulfilled, (state, action) => {
        state.movements = action.payload;
      })
      .addCase(createMedication.fulfilled, (state, action) => {
        state.medications.unshift(action.payload as Medication);
      })
      .addCase(addStockMovement.fulfilled, (state, action) => {
        const { medication, movement } = action.payload;
        const index = state.medications.findIndex((m) => m.id === medication.id);
        if (index !== -1) {
          state.medications[index] = medication;
        }
        state.movements.unshift(movement);
      });
  },
});

export const { setSearchFilter, setSelectedMedication } = pharmacySlice.actions;
export default pharmacySlice.reducer;
