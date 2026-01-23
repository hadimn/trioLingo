// app/utils/route.ts

/**
 * Checks if a given path is considered a public route.
 * A public route is accessible without authentication.
 */
export const isPublicPath = (path: string): boolean => {
  const publicRoutes = [
    "/",
    "/auth/login",
    "/auth/signup",
    "/auth/verify",
    "/auth/forgot-password",
    "/courses",
    "/course",
    "/shop",
    "/explore",
    "/about",
  ];

  // Normalize path: remove trailing slash, query params, and hashes
  const cleanPath = path.split(/[?#]/)[0]?.replace(/\/$/, "") || "/";

  return publicRoutes.some((route) => {
    if (cleanPath === route) return true;

    // Check if the current path starts with the route followed by a /
    // e.g., /courses/123 starts with /courses/
    if (route !== "/" && cleanPath.startsWith(route + "/")) return true;

    return false;
  });
};

/**
 * Checks if a given path is a guest-only route.
 * Guest-only routes are NOT accessible when logged in (e.g., login, signup).
 */
export const isGuestOnlyPath = (path: string): boolean => {
  const guestOnlyRoutes = [
    "/auth/login",
    "/auth/signup",
    "/auth/verify",
    "/auth/forgot-password",
  ];

  const normalizedPath = path.length > 1 ? path.replace(/\/$/, "") : path;

  return guestOnlyRoutes.some((route) => {
    if (normalizedPath === route) return true;
    if (normalizedPath.startsWith(route + "/")) return true;
    return false;
  });
};
