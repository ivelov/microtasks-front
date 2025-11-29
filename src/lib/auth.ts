import axios from "axios";

export type AuthResponse = { access_token: string };

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_BASE_URL || "http://localhost:4000";

const authAxios = axios.create({
  baseURL: API_BASE_URL,
});

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function setToken(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("token", token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export async function signIn(username: string, password: string): Promise<AuthResponse> {
  try {
    const response = await authAxios.post<AuthResponse>("/auth/sign-in", {
      username,
      password,
    });
    setToken(response.data.access_token);
    return response.data;
  } catch (error) {
    throw new Error("Invalid credentials");
  }
}

export async function register(username: string, password: string): Promise<AuthResponse> {
  try {
    const response = await authAxios.post<AuthResponse>("/auth/register", {
      username,
      password,
    });
    setToken(response.data.access_token);
    return response.data;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    const message = error.response?.data?.message || "Registration failed";
    throw new Error(message);
  }
}
