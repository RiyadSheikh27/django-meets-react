import { configureStore } from "@reduxjs/toolkit";
import { toast } from "sonner";

import { setupInterceptors } from "@/api/setupInterceptors";
import { ERROR_MESSAGES } from "@/constants/messages";
import authReducer, { sessionExpired } from "@/features/auth/authSlice";
import { authStorage } from "@/utils/authStorage";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    // M4-তে এখানে tasks: tasksReducer যোগ হবে
  },
});

// HTTP স্তর ও Redux জোড়ার একমাত্র জায়গা।
// refresh ব্যর্থ হলে: storage মুছি → Redux-কে জানাই (ProtectedRoute নিজে লগইনে পাঠাবে) → toast
setupInterceptors({
  onSessionExpired: () => {
    authStorage.clear();
    store.dispatch(sessionExpired());
    toast.error(ERROR_MESSAGES.SESSION_EXPIRED);
  },
});