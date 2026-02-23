import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { ConnectedApp, InsertConnectedApp } from "@shared/schema";

export function useApps() {
  return useQuery({
    queryKey: [api.apps.list.path],
    queryFn: async () => {
      const res = await fetch(api.apps.list.path);
      if (!res.ok) throw new Error("Failed to fetch apps");
      return res.json() as Promise<ConnectedApp[]>;
    },
  });
}

export function useConnectApp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertConnectedApp) => {
      const res = await fetch(api.apps.connect.path, {
        method: api.apps.connect.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to connect app");
      return res.json() as Promise<ConnectedApp>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.apps.list.path] });
    },
  });
}

export function useDisconnectApp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.apps.disconnect.path, { id });
      const res = await fetch(url, { method: api.apps.disconnect.method });
      if (!res.ok) throw new Error("Failed to disconnect app");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.apps.list.path] });
    },
  });
}
