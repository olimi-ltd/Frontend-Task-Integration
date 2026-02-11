import axios from "axios";

const baseURL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001/api";

export const api = axios.create({
  baseURL
});

export async function getAll<T>(path: string): Promise<T> {
  const res = await api.get<T>(path);
  return res.data;
}

export default api;
