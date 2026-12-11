
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User } from '../../types/auth';


// Start auth state
interface AuthState {
  user: User | null; 
  token: string | null;
  isAuthenticated: boolean; // If the user is logged in or not
  loading: boolean; // If an auth process is running
  error: string | null; 
}

// Start state for auth
const initialState: AuthState = {
  user: null, // No user is logged in
  token: null,
  isAuthenticated: false, // The user is not logged in
  loading: false, // Nothing is loading
  error: null, // No error message
};

// Make a slice for auth
const authSlice = createSlice({
  name: 'auth', // Name of the slice
  initialState,
  reducers: {
    // Reducer for a successful login
    loginSuccess: (state, action: PayloadAction<User>) => {
      state.user = action.payload; // Set the user info from the payload
      state.isAuthenticated = true; // Set the user as logged in
      state.loading = false; // Stop loading
      state.error = null; // Clear any error
    },
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload
    },
    updateUserProfile: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    
    // Reducer for a successful register
    registerSuccess: (state, action: PayloadAction<User>) => {
      state.user = action.payload; 
      state.isAuthenticated = true; 
      state.loading = false; 
    },
    // Reducer for logout
    logout: (state) => {
      state.user = null; // Clear the user info
      state.isAuthenticated = false; 
    },
  },
});


export const {
  loginSuccess,
  registerSuccess,
  updateUserProfile,
  setToken,
  logout,
} = authSlice.actions;

// Export the reducer to use in the store
export default authSlice.reducer;