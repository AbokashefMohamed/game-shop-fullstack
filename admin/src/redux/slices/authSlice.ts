import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Define the shape
interface AuthState {
  user: {
    _id: string;
    name: string;
    email: string;
    profilePic: string;
    role: string;
  } | null;
  token: string | null;
  isAuthenticated: boolean;
  error?: string | null;
  status?: "idle" | "loading" | "succeeded" | "failed";
}
// Start state for the auth slice
const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  status: "idle",
  error: null,
};
// Make the auth slice with reducers
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
     // Update user info and token and set isAuthenticated to true
    login: (
      state,
      action: PayloadAction<{ user: AuthState["user"]; token: string }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
    // Update user info and token
    setCredentials: (
      state,
      action: PayloadAction<{ user: AuthState["user"]; token: string }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
    // Clear user and token and set isAuthenticated to false
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
    },
     // Set an auth error and status failed
    setAuthError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.status = "failed";
    },
    // Clear the error and set status succeeded
    setAuthSuccess: (state) => {
      state.error = null;
      state.status = "succeeded";
      
    },
  },
});
// Export the actions so components can dispatch them
export const { login, logout, setCredentials, setAuthError, setAuthSuccess } =
  authSlice.actions;
export default authSlice.reducer;
