import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User, UserRole } from '../../types';
import { mockBackend, clearAuthToken, setAuthToken } from '../../api/client';
import { INITIAL_USERS } from '../../api/mockInitialData';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  allUsers: User[];
}

const initialUser: User = INITIAL_USERS[0]; // Admin by default for seamless preview

const initialState: AuthState = {
  user: initialUser,
  token: 'mock-initial-jwt-token',
  isAuthenticated: true,
  isLoading: false,
  error: null,
  allUsers: INITIAL_USERS,
};

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, role }: { email: string; role?: UserRole }, { rejectWithValue }) => {
    try {
      const response = await mockBackend.login(email, role);
      return response;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Échec de connexion');
    }
  }
);

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      clearAuthToken();
    },
    switchRole: (state, action: PayloadAction<UserRole>) => {
      const targetUser = state.allUsers.find((u) => u.role === action.payload) || state.allUsers[0];
      state.user = targetUser;
      state.isAuthenticated = true;
      const mockToken = `mock-token-${action.payload.toLowerCase()}`;
      state.token = mockToken;
      setAuthToken(mockToken);
    },
    setCurrentUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.access;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout, switchRole, setCurrentUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
