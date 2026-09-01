import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import patientsReducer from './slices/patientsSlice';
import appointmentsReducer from './slices/appointmentsSlice';
import consultationsReducer from './slices/consultationsSlice';
import prescriptionsReducer from './slices/prescriptionsSlice';
import laboratoryReducer from './slices/laboratorySlice';
import pharmacyReducer from './slices/pharmacySlice';
import billingReducer from './slices/billingSlice';
import doctorsServicesReducer from './slices/doctorsServicesSlice';
import dashboardReducer from './slices/dashboardSlice';
import settingsReducer from './slices/settingsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    patients: patientsReducer,
    appointments: appointmentsReducer,
    consultations: consultationsReducer,
    prescriptions: prescriptionsReducer,
    laboratory: laboratoryReducer,
    pharmacy: pharmacyReducer,
    billing: billingReducer,
    doctorsServices: doctorsServicesReducer,
    dashboard: dashboardReducer,
    settings: settingsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
