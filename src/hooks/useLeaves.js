import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { leavesApi } from '../services/leavesApi';

export const LEAVES_KEYS = {
  drivers: ['leaves', 'drivers'],
  upcoming: ['leaves', 'upcoming'],
  history: (filters) => ['leaves', 'history', filters],
};

export function useLeaveDrivers() {
  return useQuery({
    queryKey: LEAVES_KEYS.drivers,
    queryFn: async () => {
      const res = await leavesApi.getDrivers();
      return Array.isArray(res.data) ? res.data : res.data?.results ?? [];
    },
    staleTime: 60000,
  });
}

export function useUpcomingLeaves() {
  return useQuery({
    queryKey: LEAVES_KEYS.upcoming,
    queryFn: async () => {
      const res = await leavesApi.getLeaves({ scope: 'upcoming' });
      return Array.isArray(res.data) ? res.data : [];
    },
  });
}

export function useLeaveHistory(filters) {
  return useQuery({
    queryKey: LEAVES_KEYS.history(filters),
    queryFn: async () => {
      const params = { scope: 'history' };
      if (filters.driver) params.driver = filters.driver;
      if (filters.date_from) params.date_from = filters.date_from;
      if (filters.date_to) params.date_to = filters.date_to;
      const res = await leavesApi.getLeaves(params);
      return Array.isArray(res.data) ? res.data : [];
    },
  });
}

export function useMarkLeave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => leavesApi.markLeave(payload).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leaves'] });
    },
  });
}

export function useCancelLeave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => leavesApi.cancelLeave(id).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leaves'] });
    },
  });
}
