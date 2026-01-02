import { useAuth } from "~/composables/auth/useAuth";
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
        router.push('/auth/login');
      }
    },
  });
});
