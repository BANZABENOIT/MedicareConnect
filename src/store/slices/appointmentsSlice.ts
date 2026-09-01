import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Appointment, AppointmentStatus } from '../../types';
import { mockBackend } from '../../api/client';

interface AppointmentsState {
  items: Appointment[];
  selectedAppointment: Appointment | null;
  isLoading: boolean;
  error: string | null;
  filterDate: string;
  filterDoctorId: string;
  filterStatus: string;
}

const initialState: AppointmentsState = {
  items: [],
  selectedAppointment: null,
  isLoading: false,
  error: null,
  filterDate: '',
  filterDoctorId: '',
  filterStatus: 'ALL',
};

export const fetchAppointments = createAsyncThunk(
  'appointments/fetchAppointments',
  async (dateFilter: string | void, { rejectWithValue }) => {
    try {
      return await mockBackend.getAppointments(dateFilter || undefined);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement rendez-vous');
    }
  }
);

export const createAppointment = createAsyncThunk(
  'appointments/createAppointment',
  async (data: Partial<Appointment>, { rejectWithValue }) => {
    try {
      return await mockBackend.createAppointment(data);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur création rendez-vous');
    }
  }
);

export const updateAppointmentStatus = createAsyncThunk(
  'appointments/updateStatus',
  async (
    { id, status }: { id: string; status: AppointmentStatus },
    { rejectWithValue }
  ) => {
    try {
      return await mockBackend.updateAppointmentStatus(id, status);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur mise à jour statut');
    }
  }
);

export const appointmentsSlice = createSlice({
  name: 'appointments',
  initialState,
  reducers: {
    setFilterDate: (state, action: PayloadAction<string>) => {
      state.filterDate = action.payload;
    },
    setFilterDoctorId: (state, action: PayloadAction<string>) => {
      state.filterDoctorId = action.payload;
    },
    setFilterStatus: (state, action: PayloadAction<string>) => {
      state.filterStatus = action.payload;
    },
    setSelectedAppointment: (state, action: PayloadAction<Appointment | null>) => {
      state.selectedAppointment = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAppointments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAppointments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchAppointments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createAppointment.fulfilled, (state, action) => {
        state.items.unshift(action.payload as Appointment);
      })
      .addCase(updateAppointmentStatus.fulfilled, (state, action) => {
        const index = state.items.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload as Appointment;
        }
      });
  },
});

export const { setFilterDate, setFilterDoctorId, setFilterStatus, setSelectedAppointment } =
  appointmentsSlice.actions;
export default appointmentsSlice.reducer;
