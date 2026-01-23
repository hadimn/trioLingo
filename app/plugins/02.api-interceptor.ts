import { useAuth } from "~/composables/auth/useAuth";
import { isPublicPath } from "../utils/route";
// plugins/02.api-interceptor.ts
export default defineNuxtPlugin(() => {
  const { logout } = useAuth();
  const router = useRouter();

  // Intercept ALL $fetch calls globally (no need to use $api)
  globalThis.$fetch = $fetch.create({
    onResponseError({ response }) {
      // Auto-logout on 401 Unauthorized
      if (response.status === 401) {
        logout(true);
        
        // Use useRequestURL().pathname for server-side reliability
        const currentPath = useRequestURL().pathname
        const isPublic = isPublicPath(currentPath)

        // Only redirect to login if we are NOT on a public route
        if (!isPublic) {
          navigateTo(`/auth/login?redirect=${currentPath}`);
        }
      }
    },
  });
});
