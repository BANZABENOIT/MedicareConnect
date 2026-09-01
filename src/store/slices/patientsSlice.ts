import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Patient } from '../../types';
import { mockBackend } from '../../api/client';

interface PatientsState {
  items: Patient[];
  selectedPatient: Patient | null;
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
}

const initialState: PatientsState = {
  items: [],
  selectedPatient: null,
  isLoading: false,
  error: null,
  searchQuery: '',
};

export const fetchPatients = createAsyncThunk(
  'patients/fetchPatients',
  async (search: string | void, { rejectWithValue }) => {
    try {
      return await mockBackend.getPatients(search || '');
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur lors du chargement des patients');
    }
  }
);

export const fetchPatientById = createAsyncThunk(
  'patients/fetchPatientById',
  async (id: string, { rejectWithValue }) => {
    try {
      return await mockBackend.getPatientById(id);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Patient introuvable');
    }
  }
);

export const createPatient = createAsyncThunk(
  'patients/createPatient',
  async (data: Partial<Patient>, { rejectWithValue }) => {
    try {
      return await mockBackend.createPatient(data);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur lors de la création du patient');
    }
  }
);

export const updatePatient = createAsyncThunk(
  'patients/updatePatient',
  async ({ id, data }: { id: string; data: Partial<Patient> }, { rejectWithValue }) => {
    try {
      return await mockBackend.updatePatient(id, data);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur lors de la mise à jour');
    }
  }
);

export const patientsSlice = createSlice({
  name: 'patients',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedPatient: (state, action: PayloadAction<Patient | null>) => {
      state.selectedPatient = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Patients
      .addCase(fetchPatients.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPatients.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchPatients.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch Patient By Id
      .addCase(fetchPatientById.fulfilled, (state, action) => {
        state.selectedPatient = action.payload;
      })
      // Create Patient
      .addCase(createPatient.fulfilled, (state, action) => {
        state.items.unshift(action.payload as Patient);
        state.selectedPatient = action.payload as Patient;
      })
      // Update Patient
      .addCase(updatePatient.fulfilled, (state, action) => {
        const index = state.items.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload as Patient;
        }
        if (state.selectedPatient?.id === action.payload.id) {
          state.selectedPatient = action.payload as Patient;
        }
      });
  },
});

export const { setSearchQuery, setSelectedPatient } = patientsSlice.actions;
export default patientsSlice.reducer;
