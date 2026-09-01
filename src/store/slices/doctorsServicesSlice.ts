import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Doctor, MedicalService } from '../../types';
import { mockBackend } from '../../api/client';

interface DoctorsServicesState {
  doctors: Doctor[];
  services: MedicalService[];
  isLoading: boolean;
  error: string | null;
}

const initialState: DoctorsServicesState = {
  doctors: [],
  services: [],
  isLoading: false,
  error: null,
};

export const fetchDoctorsAndServices = createAsyncThunk(
  'doctorsServices/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const [doctors, services] = await Promise.all([
        mockBackend.getDoctors(),
        mockBackend.getServices(),
      ]);
      return { doctors, services };
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement personnel et services');
    }
  }
);

export const fetchDoctors = createAsyncThunk(
  'doctorsServices/fetchDoctors',
  async (_, { rejectWithValue }) => {
    try {
      return await mockBackend.getDoctors();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement médecins');
    }
  }
);

export const fetchServices = createAsyncThunk(
  'doctorsServices/fetchServices',
  async (_, { rejectWithValue }) => {
    try {
      return await mockBackend.getServices();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement services');
    }
  }
);

export const doctorsServicesSlice = createSlice({
  name: 'doctorsServices',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDoctorsAndServices.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDoctorsAndServices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.doctors = action.payload.doctors;
        state.services = action.payload.services;
      })
      .addCase(fetchDoctorsAndServices.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchDoctors.fulfilled, (state, action) => {
        state.doctors = action.payload;
      })
      .addCase(fetchServices.fulfilled, (state, action) => {
        state.services = action.payload;
      });
  },
});

export default doctorsServicesSlice.reducer;
