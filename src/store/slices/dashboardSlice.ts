import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { DashboardStats, AuditLog } from '../../types';
import { mockBackend } from '../../api/client';
import { INITIAL_STATS, INITIAL_AUDIT_LOGS } from '../../api/mockInitialData';

interface DashboardState {
  stats: DashboardStats;
  auditLogs: AuditLog[];
  isLoading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  stats: INITIAL_STATS,
  auditLogs: INITIAL_AUDIT_LOGS,
  isLoading: false,
  error: null,
};

export const fetchDashboardData = createAsyncThunk(
  'dashboard/fetchData',
  async (_, { rejectWithValue }) => {
    try {
      const [stats, auditLogs] = await Promise.all([
        mockBackend.getDashboardStats(),
        mockBackend.getAuditLogs(),
      ]);
      return { stats, auditLogs };
    } catch (err: any) {
      return rejectWithValue(err.message || 'Erreur chargement tableau de bord');
    }
  }
);

export const fetchDashboardStats = fetchDashboardData;

export const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardData.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDashboardData.fulfilled, (state, action) => {
        state.isLoading = false;
        state.stats = action.payload.stats;
        state.auditLogs = action.payload.auditLogs;
      })
      .addCase(fetchDashboardData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export default dashboardSlice.reducer;
