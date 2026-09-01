import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { API_BASE_URL } from '../../api/endpoints';
import { setApiConfig } from '../../api/client';

interface SettingsState {
  apiBaseUrl: string;
  useLiveApi: boolean;
  clinicName: string;
  clinicAddress: string;
  clinicPhone: string;
  clinicEmail: string;
  currency: string;
  theme: 'light' | 'dark' | 'system';
  compactDensity: boolean;
}

const initialState: SettingsState = {
  apiBaseUrl: localStorage.getItem('medicare_api_base_url') || API_BASE_URL,
  useLiveApi: localStorage.getItem('medicare_use_live_api') === 'true',
  clinicName: 'Centre Médical MediCare Connect',
  clinicAddress: '12 Avenue des Praticiens, 75013 Paris',
  clinicPhone: '+33 1 44 55 66 77',
  clinicEmail: 'contact@medicare-connect.fr',
  currency: '€',
  theme: 'light',
  compactDensity: true,
};

export const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    updateApiSettings: (
      state,
      action: PayloadAction<{ apiBaseUrl: string; useLiveApi: boolean }>
    ) => {
      state.apiBaseUrl = action.payload.apiBaseUrl;
      state.useLiveApi = action.payload.useLiveApi;
      setApiConfig(action.payload.apiBaseUrl, action.payload.useLiveApi);
    },
    updateClinicInfo: (
      state,
      action: PayloadAction<{
        clinicName: string;
        clinicAddress: string;
        clinicPhone: string;
        clinicEmail: string;
        currency: string;
      }>
    ) => {
      state.clinicName = action.payload.clinicName;
      state.clinicAddress = action.payload.clinicAddress;
      state.clinicPhone = action.payload.clinicPhone;
      state.clinicEmail = action.payload.clinicEmail;
      state.currency = action.payload.currency;
    },
    toggleDensity: (state) => {
      state.compactDensity = !state.compactDensity;
    },
  },
});

export const { updateApiSettings, updateClinicInfo, toggleDensity } = settingsSlice.actions;
export default settingsSlice.reducer;
