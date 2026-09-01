import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Consultation } from '../../types';
import { mockBackend } from '../../api/client';

interface ConsultationsState {
  items: Consultation[];
  selectedConsultation: Consultation | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ConsultationsState = {
  items: [],
  selectedConsultation: null,
  isLoading: false,
  error: null,
};

export const fetchConsultations = createAsyncThunk(
  'consultations/fetchConsultations',
  async (patientId: string | void, { rejectWithValue }) => {
    try {
      return await mockBackend.getConsultations(patientId || undefined);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement consultations');
    }
  }
);

export const createConsultation = createAsyncThunk(
  'consultations/createConsultation',
  async (data: Partial<Consultation>, { rejectWithValue }) => {
    try {
      return await mockBackend.createConsultation(data);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur enregistrement consultation');
    }
  }
);

export const consultationsSlice = createSlice({
  name: 'consultations',
  initialState,
  reducers: {
    setSelectedConsultation: (state, action: PayloadAction<Consultation | null>) => {
      state.selectedConsultation = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConsultations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchConsultations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchConsultations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createConsultation.fulfilled, (state, action) => {
        state.items.unshift(action.payload as Consultation);
        state.selectedConsultation = action.payload as Consultation;
      });
  },
});

export const { setSelectedConsultation } = consultationsSlice.actions;
export default consultationsSlice.reducer;
