// plugins/01.auth-init.ts

import { useAuth } from "~/composables/auth/useAuth";

export default defineNuxtPlugin(async () => {
  const { verifyToken, logout, isAuthenticated } = useAuth();

  // Only verify if user appears to be authenticated
  if (isAuthenticated.value) {
    const isValid = await verifyToken();
    
    if (!isValid) {
      // Token is invalid, logout without API call
      await logout(true);
    }
  }
});
