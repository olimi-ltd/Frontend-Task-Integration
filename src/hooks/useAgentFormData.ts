import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";

export const useLanguages = () =>
  useQuery({
    queryKey: ["languages"],
    queryFn: async () => (await api.get("/languages")).data,
  });

export const useVoices = () =>
  useQuery({
    queryKey: ["voices"],
    queryFn: async () => (await api.get("/voices")).data,
  });

export const usePrompts = () =>
  useQuery({
    queryKey: ["prompts"],
    queryFn: async () => (await api.get("/prompts")).data,
  });

export const useModels = () =>
  useQuery({
    queryKey: ["models"],
    queryFn: async () => (await api.get("/models")).data,
  });
