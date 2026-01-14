// types/shop/ApiResponse.ts

export interface ApiSuccessResponse<T> {
  status: true;
  message: string;
  data: T;
}

export interface ApiErrorResponse<T = null> {
  status: false;
  message: string;
  data?: T;
  errors?: string[];
}

export type ApiResponse<T, E = null> =
  | ApiSuccessResponse<T>
  | ApiErrorResponse<E>;
