export type UserRole = "ADMIN" | "USER";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
}

export interface RegisterFormValues extends RegisterDto {
  confirmPassword: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

