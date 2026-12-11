import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { fleetService } from '../services/api';
import { queryKeys } from '../queryKeys';

export const DASHBOARD_QUERY_KEY = queryKeys.dashboard();

export function useDashboard(params = {}, { enabled = true } = {}) {
  const hasParams = params && Object.keys(params).length > 0;
  const key = queryKeys.dashboard(params);
  const query = useQuery({
    queryKey: key,
    queryFn: async ({ signal }) => {
      const res = await fleetService.getFleetDashboard(hasParams ? params : undefined, { signal });
      return res.data;
    },
    placeholderData: keepPreviousData,
    enabled,
    retry: 1,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
    staleTime: 30000,
  });

  return query;
}
