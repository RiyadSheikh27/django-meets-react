export const ERROR_MESSAGES = Object.freeze({
  NETWORK: "Cannot reach the server. Check your connection and try again.",
  GENERIC: "Something went wrong. Please try again.",
  VALIDATION: "Please correct the highlighted fields.",
  SESSION_EXPIRED: "Your session has expired. Please sign in again.",
});

export const VALIDATION_MESSAGES = Object.freeze({
  USERNAME_REQUIRED: "Username is required.",
  PASSWORD_REQUIRED: "Password is required.",
});

export const SUCCESS_MESSAGES = Object.freeze({
  LOGIN: (name) => `Welcome back, ${name}!`,
  LOGOUT: "You have been signed out.",
});