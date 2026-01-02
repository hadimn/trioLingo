// // utils/api.ts
// // Nuxt 4.2.2 - Production Ready API Utility
// import type { FetchOptions } from 'ofetch'
// import type { UseFetchOptions } from '#app'
// import type { Ref, ComputedRef } from 'vue'

// // ============================================================================
// // TYPES
// // ============================================================================

// export interface ApiSuccessResponse<T> {
//   status: true
//   message: string
//   data: T
// }

// export interface ApiErrorResponse {
//   status: false
//   message: string
//   errors: string[]
// }

// export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse

// export interface UseApiOptions<T> extends Omit<FetchOptions<'json'>, 'method'> {
//   method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'
//   immediate?: boolean
//   timeout?: number
//   transform?: (data: T) => any
//   onSuccess?: (data: ApiSuccessResponse<T>) => void
//   onError?: (error: ApiErrorResponse | Error) => void
//   watch?: (Ref<any> | ComputedRef<any>)[]
//   watchDeep?: boolean
//   retry?: number
//   retryDelay?: number
// }

// export interface UseApiReturn<T> {
//   data: Ref<T | null>
//   error: Ref<ApiErrorResponse | Error | null>
//   pending: Ref<boolean>
//   statusCode: Ref<number | null>
//   execute: () => Promise<T | null>
//   refresh: () => Promise<T | null>
//   clear: () => void
// }

// export interface UseAsyncApiReturn<T> {
//   data: ComputedRef<T | null>
//   error: ComputedRef<ApiErrorResponse | Error | null>
//   pending: Ref<boolean>
//   status: Ref<'idle' | 'pending' | 'success' | 'error'>
//   refresh: () => Promise<void>
//   execute: () => Promise<T | null>
//   clear: () => void
// }

// // ============================================================================
// // HELPERS
// // ============================================================================

// const buildUrl = (
//   url: string | (() => string) | Ref<string>,
//   baseURL?: string
// ): string => {
//   let path: string

//   if (typeof url === 'string') {
//     path = url
//   } else if (typeof url === 'function') {
//     path = url()
//   } else {
//     path = unref(url)
//   }

//   const config = useRuntimeConfig()
//   const apiBase = (baseURL || config.public.apiBaseUrl || '/api') as string
//   const base = apiBase.endsWith('/') ? apiBase.slice(0, -1) : apiBase

//   return `${base}${path.startsWith('/') ? path : `/${path}`}`
// }

// // ============================================================================
// // CORE API - Client-side with full control
// // ============================================================================

// /**
//  * Core API composable - Manual execution control, client-side only
//  * Perfect for event-driven data fetching (forms, button clicks, etc)
//  *
//  * @example
//  * const { data, pending, error, execute } = useApi('/users')
//  * const handleClick = async () => {
//  *   await execute()
//  * }
//  */
// export const useApi = <T = any>(
//   url: string | (() => string) | Ref<string>,
//   options: UseApiOptions<T> = {}
// ): UseApiReturn<T> => {
//   const {
//     immediate = false,
//     timeout = 30000,
//     transform,
//     onSuccess,
//     onError,
//     watch: watchList,
//     watchDeep = false,
//     retry = 0,
//     retryDelay = 1000,
//     ...fetchOptions
//   } = options

//   const data = ref<T | null>(null) as Ref<T | null>
//   const error = ref<ApiErrorResponse | Error | null>(null) as Ref<ApiErrorResponse | Error | null>
//   const pending = ref(false) as Ref<boolean>
//   const statusCode = ref<number | null>(null) as Ref<number | null>
//   let retryCount = 0

//   const execute = async (): Promise<T | null> => {
//     pending.value = true
//     error.value = null
//     statusCode.value = null

//     try {
//       const fullUrl = buildUrl(url)

//       const response = await $fetch<ApiResponse<T>>(fullUrl, {
//         timeout,
//         ...fetchOptions,
//       } as any)

//       // Get status from response headers if available
//       if (response && typeof response === 'object') {
//         statusCode.value = 200
//       }

//       if (!response.status) {
//         const errorResponse = response as ApiErrorResponse
//         error.value = errorResponse
//         onError?.(errorResponse)
//         return null
//       }

//       const successResponse = response as ApiSuccessResponse<T>
//       const transformedData = transform
//         ? transform(successResponse.data)
//         : successResponse.data

//       data.value = transformedData
//       onSuccess?.(successResponse)
//       retryCount = 0

//       return transformedData
//     } catch (err) {
//       const apiError = err instanceof Error ? err : new Error(String(err))

//       if (retryCount < retry) {
//         retryCount++
//         await new Promise((resolve) => setTimeout(resolve, retryDelay))
//         return execute()
//       }

//       error.value = apiError
//       onError?.(apiError)
//       return null
//     } finally {
//       pending.value = false
//     }
//   }

//   const clear = (): void => {
//     data.value = null
//     error.value = null
//     statusCode.value = null
//     pending.value = false
//     retryCount = 0
//   }

//   if (process.client) {
//     if (immediate) {
//       execute()
//     }

//     if (watchList && watchList.length > 0) {
//       const watchSources = watchList as any
//       watch(
//         watchSources,
//         () => {
//           execute()
//         },
//         { deep: watchDeep }
//       )
//     }
//   }

//   return {
//     data,
//     error,
//     pending,
//     statusCode,
//     execute,
//     refresh: execute,
//     clear,
//   }
// }

// // ============================================================================
// // SSR-SAFE FETCH - Auto-execute with built-in caching
// // ============================================================================

// /**
//  * SSR-safe fetch with automatic SSR data hydration
//  * Data is fetched on server, transferred to client - preventing double fetch
//  * Blocks page navigation by default, use lazy: true for non-blocking
//  *
//  * @example
//  * const { data, pending } = await useFetchApi('/users')
//  * const { data, pending } = await useFetchApi('/users', { key: 'users' })
//  */
// export const useFetchApi = <T = any>(
//   url: string | (() => string),
//   options: UseApiOptions<T> & UseFetchOptions<T> = {}
// ): UseAsyncApiReturn<T> => {
//   const {
//     immediate,
//     timeout = 30000,
//     transform,
//     onSuccess,
//     onError,
//     watch: watchList,
//     retry = 0,
//     retryDelay = 1000,
//     method,
//     key,
//     default: defaultValue,
//     ...fetchOptions
//   } = options

//   let retryCount = 0

//   const asyncData = useFetch<ApiResponse<T>>(
//     () => buildUrl(url),
//     {
//       timeout,
//       immediate: immediate ?? true,
//       watch: (watchList as any) || [],
//       method: (method as any) || 'GET',
//       key: key || `api:${buildUrl(url)}`,
//       default: defaultValue,
//       ...fetchOptions,
//     } as any
//   )

//   const data = computed<T | null>(() => {
//     if (!asyncData.data.value) return null
//     if (!asyncData.data.value.status) return null

//     const response = asyncData.data.value as ApiSuccessResponse<T>
//     return transform ? transform(response.data) : response.data
//   })

//   const error = computed<ApiErrorResponse | Error | null>(() => {
//     if (!asyncData.data.value) return (asyncData.error.value as any) || null
//     if (asyncData.data.value.status) return null

//     const response = asyncData.data.value as ApiErrorResponse
//     const errorObj = Object.assign(new Error(response.message), {
//       errors: response.errors,
//     })
//     return errorObj as ApiErrorResponse | Error
//   })

//   const execute = async (): Promise<T | null> => {
//     try {
//       await asyncData.execute?.()

//       if (asyncData.data.value?.status) {
//         const response = asyncData.data.value as ApiSuccessResponse<T>
//         onSuccess?.(response)
//         retryCount = 0
//         return transform ? transform(response.data) : response.data
//       } else if (asyncData.data.value) {
//         const response = asyncData.data.value as ApiErrorResponse
//         onError?.(response)
//         return null
//       }

//       return null
//     } catch (err) {
//       const apiError = err instanceof Error ? err : new Error(String(err))

//       if (retryCount < retry) {
//         retryCount++
//         await new Promise((resolve) => setTimeout(resolve, retryDelay))
//         return execute()
//       }

//       onError?.(apiError)
//       return null
//     }
//   }

//   const refresh = async (): Promise<void> => {
//     if (asyncData.refresh) {
//       await asyncData.refresh()
//     } else {
//       await execute()
//     }
//   }

//   const clear = (): void => {
//     asyncData.clear?.()
//   }

//   return {
//     data,
//     error,
//     pending: asyncData.pending,
//     status: asyncData.status,
//     refresh,
//     execute,
//     clear,
//   }
// }

// /**
//  * Lazy fetch - SSR-safe but non-blocking (doesn't block navigation)
//  * Data fetches after navigation, useful for list pages with pagination
//  *
//  * @example
//  * const { data, execute } = useLazyFetchApi('/users')
//  * await execute() // manually trigger
//  */
// export const useLazyFetchApi = <T = any>(
//   url: string | (() => string),
//   options: UseApiOptions<T> & UseFetchOptions<T> = {}
// ): UseAsyncApiReturn<T> => {
//   return useFetchApi<T>(url, { ...options, immediate: false })
// }

// // ============================================================================
// // HTTP SHORTCUTS - Core API (Client-side)
// // ============================================================================

// export const useGet = <T = any>(
//   url: string | (() => string) | Ref<string>,
//   options?: Omit<UseApiOptions<T>, 'method'>
// ): UseApiReturn<T> => {
//   return useApi<T>(url, { ...options, method: 'GET' })
// }

// export const usePost = <T = any>(
//   url: string | (() => string) | Ref<string>,
//   options?: Omit<UseApiOptions<T>, 'method'>
// ): UseApiReturn<T> => {
//   return useApi<T>(url, { ...options, method: 'POST' })
// }

// export const usePut = <T = any>(
//   url: string | (() => string) | Ref<string>,
//   options?: Omit<UseApiOptions<T>, 'method'>
// ): UseApiReturn<T> => {
//   return useApi<T>(url, { ...options, method: 'PUT' })
// }

// export const usePatch = <T = any>(
//   url: string | (() => string) | Ref<string>,
//   options?: Omit<UseApiOptions<T>, 'method'>
// ): UseApiReturn<T> => {
//   return useApi<T>(url, { ...options, method: 'PATCH' })
// }

// export const useDelete = <T = any>(
//   url: string | (() => string) | Ref<string>,
//   options?: Omit<UseApiOptions<T>, 'method'>
// ): UseApiReturn<T> => {
//   return useApi<T>(url, { ...options, method: 'DELETE' })
// }

// export const useHead = <T = any>(
//   url: string | (() => string) | Ref<string>,
//   options?: Omit<UseApiOptions<T>, 'method'>
// ): UseApiReturn<T> => {
//   return useApi<T>(url, { ...options, method: 'HEAD' })
// }

// export const useOptions = <T = any>(
//   url: string | (() => string) | Ref<string>,
//   options?: Omit<UseApiOptions<T>, 'method'>
// ): UseApiReturn<T> => {
//   return useApi<T>(url, { ...options, method: 'OPTIONS' })
// }

// // ============================================================================
// // HTTP SHORTCUTS - SSR-Safe useFetch
// // ============================================================================

// export const useGetFetch = <T = any>(
//   url: string | (() => string),
//   options?: Omit<UseApiOptions<T> & UseFetchOptions<T>, 'method'>
// ): UseAsyncApiReturn<T> => {
//   return useFetchApi<T>(url, { ...options, method: 'GET' })
// }

// export const usePostFetch = <T = any>(
//   url: string | (() => string),
//   options?: Omit<UseApiOptions<T> & UseFetchOptions<T>, 'method'>
// ): UseAsyncApiReturn<T> => {
//   return useFetchApi<T>(url, { ...options, method: 'POST' })
// }

// export const usePutFetch = <T = any>(
//   url: string | (() => string),
//   options?: Omit<UseApiOptions<T> & UseFetchOptions<T>, 'method'>
// ): UseAsyncApiReturn<T> => {
//   return useFetchApi<T>(url, { ...options, method: 'PUT' })
// }

// export const usePatchFetch = <T = any>(
//   url: string | (() => string),
//   options?: Omit<UseApiOptions<T> & UseFetchOptions<T>, 'method'>
// ): UseAsyncApiReturn<T> => {
//   return useFetchApi<T>(url, { ...options, method: 'PATCH' })
// }

// export const useDeleteFetch = <T = any>(
//   url: string | (() => string),
//   options?: Omit<UseApiOptions<T> & UseFetchOptions<T>, 'method'>
// ): UseAsyncApiReturn<T> => {
//   return useFetchApi<T>(url, { ...options, method: 'DELETE' })
// }

// // ============================================================================
// // HTTP SHORTCUTS - Lazy SSR-Safe (Non-blocking)
// // ============================================================================

// export const useLazyGetFetch = <T = any>(
//   url: string | (() => string),
//   options?: Omit<UseApiOptions<T> & UseFetchOptions<T>, 'method'>
// ): UseAsyncApiReturn<T> => {
//   return useLazyFetchApi<T>(url, { ...options, method: 'GET' })
// }

// export const useLazyPostFetch = <T = any>(
//   url: string | (() => string),
//   options?: Omit<UseApiOptions<T> & UseFetchOptions<T>, 'method'>
// ): UseAsyncApiReturn<T> => {
//   return useLazyFetchApi<T>(url, { ...options, method: 'POST' })
// }

// export const useLazyPutFetch = <T = any>(
//   url: string | (() => string),
//   options?: Omit<UseApiOptions<T> & UseFetchOptions<T>, 'method'>
// ): UseAsyncApiReturn<T> => {
//   return useLazyFetchApi<T>(url, { ...options, method: 'PUT' })
// }

// export const useLazyPatchFetch = <T = any>(
//   url: string | (() => string),
//   options?: Omit<UseApiOptions<T> & UseFetchOptions<T>, 'method'>
// ): UseAsyncApiReturn<T> => {
//   return useLazyFetchApi<T>(url, { ...options, method: 'PATCH' })
// }

// export const useLazyDeleteFetch = <T = any>(
//   url: string | (() => string),
//   options?: Omit<UseApiOptions<T> & UseFetchOptions<T>, 'method'>
// ): UseAsyncApiReturn<T> => {
//   return useLazyFetchApi<T>(url, { ...options, method: 'DELETE' })
// }