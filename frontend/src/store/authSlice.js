import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import * as authApi from '../apis/auth';
import * as usersApi from '../apis/users';

/**
 * Asks the API whether the browser already holds a valid session. This runs once
 * on start-up, which is what keeps a signed-in user signed in across refreshes.
 */
export const loadSession = createAsyncThunk('auth/loadSession', async (_, { rejectWithValue }) => {
  try {
    return await authApi.fetchSession();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const loadProviders = createAsyncThunk('auth/loadProviders', async () => {
  try {
    return await authApi.fetchProviders();
  } catch {
    // Provider discovery is a nicety; if it fails the local login form still works.
    return { google: false, facebook: false };
  }
});

export const registerUser = createAsyncThunk('auth/register', async (details, { rejectWithValue }) => {
  try {
    return await authApi.register(details);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    return await authApi.login(credentials);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async ({ userId, details }, { rejectWithValue }) => {
    try {
      return await usersApi.updateUser(userId, details);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    return await authApi.logout();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const initialState = {
  user: null,
  isAuthenticated: false,
  // 'checking' until the initial session lookup resolves, so protected routes can
  // wait instead of bouncing a signed-in user to the login page on first paint.
  status: 'checking',
  submitting: false,
  error: null,
  providers: { google: false, facebook: false }
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    // Used when the API reports 401 mid-session (an expired or destroyed session).
    sessionExpired(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.status = 'ready';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadSession.pending, (state) => {
        state.status = 'checking';
      })
      .addCase(loadSession.fulfilled, (state, action) => {
        state.status = 'ready';
        state.isAuthenticated = Boolean(action.payload.loggedIn);
        state.user = action.payload.user || null;
      })
      .addCase(loadSession.rejected, (state) => {
        state.status = 'ready';
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(loadProviders.fulfilled, (state, action) => {
        state.providers = action.payload;
      });

    // Registering and logging in both establish a session and share the shape of
    // their response, so they are handled together.
    for (const thunk of [registerUser, loginUser]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.submitting = true;
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.submitting = false;
          state.isAuthenticated = true;
          state.status = 'ready';
          state.user = action.payload.user;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.submitting = false;
          state.error = action.payload || 'Something went wrong';
        });
    }

    builder
      .addCase(updateProfile.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.submitting = false;
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || 'Unable to save your profile';
      });

    builder
      .addCase(logoutUser.pending, (state) => {
        state.submitting = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.submitting = false;
        state.isAuthenticated = false;
        state.user = null;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || 'Unable to sign out';
      });
  }
});

export const { clearAuthError, sessionExpired } = authSlice.actions;

export const selectAuth = (state) => state.auth;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthReady = (state) => state.auth.status === 'ready';

export default authSlice.reducer;
