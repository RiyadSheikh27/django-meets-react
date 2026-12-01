import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { authApi } from "@/api/authApi";
import { ERROR_MESSAGES } from "@/constants/messages";
import { REQUEST_STATUS } from "@/constants/status";
import { authStorage } from "@/utils/authStorage";
import { parseApiError } from "@/utils/parseApiError";

// লগআউট অবস্থার ছাঁচ: logout ও সেশন-শেষ দুই জায়গাতেই এটা লাগে
const LOGGED_OUT_STATE = {
  user: null,
  isAuthenticated: false,
  status: REQUEST_STATUS.IDLE,
  error: null,
};

// reload-এর পরেও লগইন টিকে থাকার কৌশল: store তৈরির সময় localStorage থেকে পড়ে নিই
const getInitialState = () => {
  const user = authStorage.getUser();
  const hasToken = Boolean(authStorage.getAccessToken());

  return {
    user: hasToken ? user : null,
    isAuthenticated: Boolean(hasToken && user),
    status: REQUEST_STATUS.IDLE,
    error: null,
  };
};

export const loginThunk = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const data = await authApi.login(credentials);

      // Side effect (localStorage লেখা) reducer-এ নয়, এখানে
      authStorage.setTokens({ access: data.access, refresh: data.refresh });
      const user = { full_name: data.full_name, username: data.username };
      authStorage.setUser(user);

      // token return করছি না: return মান action payload হয়ে DevTools-এ দেখা যায়
      return user;
    } catch (error) {
      return rejectWithValue(parseApiError(error));
    }
  },
);

export const logoutThunk = createAsyncThunk("auth/logout", async () => {
  const refresh = authStorage.getRefreshToken();
  try {
    if (refresh) await authApi.logout(refresh);
  } catch {
    // সার্ভার ব্যর্থ হলেও ব্যবহারকারী logout করতে চায়: এই ব্যর্থতা এড়িয়ে যাই
  } finally {
    authStorage.clear();
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState: getInitialState(),

  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    // সেশন শেষ (refresh ব্যর্থ): শুধু state পরিষ্কার।
    // storage মোছা ও toast দেখানো বাইরে (store.js) হয়, কারণ reducer খাঁটি থাকতে হবে
    sessionExpired: () => LOGGED_OUT_STATE,
  },

  extraReducers: (builder) => {
    builder
      .addCase(loginThunk.pending, (state) => {
        state.status = REQUEST_STATUS.LOADING;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.status = REQUEST_STATUS.SUCCEEDED;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.status = REQUEST_STATUS.FAILED;
        state.error = action.payload ?? {
          message: ERROR_MESSAGES.GENERIC,
          fieldErrors: {},
          status: null,
        };
      })
      .addCase(logoutThunk.fulfilled, () => LOGGED_OUT_STATE);
  },
});

export const { clearAuthError, sessionExpired } = authSlice.actions;
export default authSlice.reducer;

export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthStatus = (state) => state.auth.status;
export const selectAuthError = (state) => state.auth.error;