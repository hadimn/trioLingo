// middleware/auth.global.ts
export default defineNuxtRouteMiddleware((to, from) => {
    const accessToken = useCookie('access-token') // Note: fixed typo 'acccess-token'
    const isAuthenticated = computed(() => !!accessToken.value)
    
    // Define public routes that don't require authentication
    const publicRoutes = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/verify', '/']
    
    // Check if the current route is public
    const isPublicRoute = publicRoutes.some(route => to.path.startsWith(route))
    
    // Only redirect if user is not authenticated AND trying to access a protected route
    if (!isAuthenticated.value && !isPublicRoute) {
        return navigateTo('/auth/login')
    }
    
    // Optional: Redirect authenticated users away from login page
    if (isAuthenticated.value && to.path.startsWith('/auth/login')) {
        return navigateTo('/') // or wherever you want authenticated users to go
    }
})
