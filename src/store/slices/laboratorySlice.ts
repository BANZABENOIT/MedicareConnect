import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { LabRequest, LabTestCatalogItem } from '../../types';
import { mockBackend } from '../../api/client';

interface LaboratoryState {
  catalog: LabTestCatalogItem[];
  requests: LabRequest[];
  selectedRequest: LabRequest | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: LaboratoryState = {
  catalog: [],
  requests: [],
  selectedRequest: null,
  isLoading: false,
  error: null,
};

export const fetchLabCatalog = createAsyncThunk(
  'laboratory/fetchCatalog',
  async (_, { rejectWithValue }) => {
    try {
      return await mockBackend.getLabCatalog();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement catalogue labo');
    }
  }
);

export const fetchLabRequests = createAsyncThunk(
  'laboratory/fetchRequests',
  async (_, { rejectWithValue }) => {
    try {
      return await mockBackend.getLabRequests();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement demandes labo');
    }
  }
);

export const createLabRequest = createAsyncThunk(
  'laboratory/createRequest',
  async (data: Partial<LabRequest>, { rejectWithValue }) => {
    try {
      return await mockBackend.createLabRequest(data);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur création demande labo');
    }
  }
);

export const updateLabResultsAndStatus = createAsyncThunk(
  'laboratory/updateResults',
  async (
    payload: { id: string; updates?: Partial<LabRequest> } & Partial<LabRequest>,
    { rejectWithValue }
  ) => {
    try {
      const { id, updates, ...rest } = payload;
      const finalUpdates = updates ? { ...updates, ...rest } : rest;
      return await mockBackend.updateLabStatusAndResults(id, finalUpdates);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur mise à jour résultats labo');
    }
  }
);

export const updateLabResults = updateLabResultsAndStatus;

export const laboratorySlice = createSlice({
  name: 'laboratory',
  initialState,
  reducers: {
    setSelectedLabRequest: (state, action: PayloadAction<LabRequest | null>) => {
      state.selectedRequest = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLabCatalog.fulfilled, (state, action) => {
        state.catalog = action.payload;
      })
      .addCase(fetchLabRequests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLabRequests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.requests = action.payload;
      })
      .addCase(fetchLabRequests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createLabRequest.fulfilled, (state, action) => {
        state.requests.unshift(action.payload as LabRequest);
      })
      .addCase(updateLabResultsAndStatus.fulfilled, (state, action) => {
        const index = state.requests.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) {
          state.requests[index] = action.payload as LabRequest;
        }
        if (state.selectedRequest?.id === action.payload.id) {
          state.selectedRequest = action.payload as LabRequest;
        }
      });
  },
});

export const { setSelectedLabRequest } = laboratorySlice.actions;
export default laboratorySlice.reducer;
