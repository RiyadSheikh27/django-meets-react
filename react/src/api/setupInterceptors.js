import { authApi } from "@/api/authApi";
import axiosInstance from "@/api/axiosInstance";
import { ENDPOINTS } from "@/constants/api";
import { authStorage } from "@/utils/authStorage";

// এই দুই endpoint-এ token বসাব না, আর এদের 401-এ refresh চালাব না
const AUTH_PATHS = [ENDPOINTS.AUTH.LOGIN, ENDPOINTS.AUTH.REFRESH];
const isAuthPath = (url) => AUTH_PATHS.some((path) => url?.endsWith(path));

// refresh-এর কতটা দেওয়ার দরকার না: server যদি স্পষ্টভাবে refresh token প্রত্যাখ্যান করে
const REFRESH_REJECTED_STATUSES = [400, 401, 403];

// চলমান refresh-এর promise। একসাথে অনেক 401 এলে সবাই এটারই অপেক্ষা করে (single-flight)
let refreshPromise = null;

export function setupInterceptors({ onSessionExpired }) {
  const refreshAccessToken = () => {
    if (!refreshPromise) {
      refreshPromise = authApi
        .refresh(authStorage.getRefreshToken())
        .then(({ access, refresh }) => {
          // rotation: নতুন refresh token-ও আসে, পুরনোটা বাতিল। দুটোই সংরক্ষণ
          authStorage.setTokens({ access, refresh });
          return access;
        })
        .catch((error) => {
          // সার্ভার refresh token প্রত্যাখ্যান করলেই সেশন শেষ।
          // নেটওয়ার্ক-ফাঁড়া বা 5xx হলে ব্যবহারকারীকে logout করি না, শুধু এই request ব্যর্থ হোক
          if (REFRESH_REJECTED_STATUSES.includes(error.response?.status)) {
            onSessionExpired();
          }
          throw error;
        })
        .finally(() => {
          // শেষ হলে (সফল বা ব্যর্থ) পরের বার নতুন refresh শুরু করা যাবে
          refreshPromise = null;
        });
    }
    return refreshPromise;
  };

  // ---------- Request interceptor: প্রতিটি request-এর আগে ----------
  axiosInstance.interceptors.request.use((config) => {
    const token = authStorage.getAccessToken();
    // ⚠️ login/refresh-এ token বসাই না: DRF-এ মেয়াদোত্তীর্ণ token পাঠালে AllowAny endpoint-ও 401 দিতে পারে
    if (token && !isAuthPath(config.url)) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config; // config ফেরত না দিলে request আটকে যায়
  });

  // ---------- Response interceptor: প্রতিটি উত্তরের পরে ----------
  axiosInstance.interceptors.response.use(
    // সফল উত্তর (2xx): যেমন আছে তেমন ছেড়ে দিই
    (response) => response,

    // ব্যর্থ উত্তর (2xx ছাড়া সব)
    async (error) => {
      const originalRequest = error.config;

      const shouldRefresh =
        error.response?.status === 401 &&
        Boolean(originalRequest) &&
        !originalRequest._retry && // পাহারা ১: একই request দ্বিতীয়বার নয়
        !isAuthPath(originalRequest.url) && // পাহারা ২: login/refresh নিজে নয়
        Boolean(authStorage.getRefreshToken()); // পাহারা ৩: refresh token আছে

      if (!shouldRefresh) return Promise.reject(error);

      originalRequest._retry = true;

      try {
        await refreshAccessToken(); // একসাথে অনেকে এলে সবাই একই promise-এর অপেক্ষা করবে
      } catch {
        return Promise.reject(error); // refresh ব্যর্থ: আসল 401-ই কলারকে জানাই
      }

      // পুনরায় পাঠাই। request interceptor আবার চলবে এবং storage থেকে নতুন token বসাবে
      return axiosInstance(originalRequest);
    },
  );
}