export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
}

export interface UserAuth<T> {
  user: T;
  token: string;
  user_id: number;
  type: string;
}
