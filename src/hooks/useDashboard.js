import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboard';

const POLL_MS = 2500;
const POLL_MAX = 120;

function newestScannedAt(data) {
  const times = (data?.devices || [])
    .map((d) => Date.parse(d.scanned_at || d.updated_at || ''))
    .filter(Number.isFinite);
  return times.length ? Math.max(...times) : 0;
}

/**
 * P2 #22: poll until the scan generation advances past the baseline that
 * existed when refresh was requested — old cached rows no longer stop
 * polling early. `isCurrent` lets callers abandon polling on unmount /
 * account change.
 */
function pollUntilFreshScan(serverId, qc, baseline, attempt = 0) {
  if (attempt >= POLL_MAX) return;
  setTimeout(async () => {
    // Account switched / cache cleared: stop polling for the old account.
    if (!qc.getQueryData(['servers'])) return;
    try {
      const data = await dashboardApi.get(serverId);
      if (newestScannedAt(data) > baseline) {
        qc.setQueryData(['dashboard', serverId], data);
        return;
      }
      pollUntilFreshScan(serverId, qc, baseline, attempt + 1);
    } catch {
      pollUntilFreshScan(serverId, qc, baseline, attempt + 1);
    }
  }, POLL_MS);
}

export function useDashboard(serverId) {
  return useQuery({
    queryKey: ['dashboard', serverId],
    queryFn: () => dashboardApi.get(serverId),
    enabled: Boolean(serverId),
    staleTime: 0,
  });
}

export function useRefreshDashboard(serverId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => dashboardApi.refresh(serverId),
    onMutate: () => ({ baseline: newestScannedAt(qc.getQueryData(['dashboard', serverId])) }),
    onSuccess: (data, _vars, context) => {
      const baseline = context?.baseline ?? 0;
      if (data?.devices?.length && newestScannedAt(data) > baseline) {
        qc.setQueryData(['dashboard', serverId], data);
      }
      if (data?.queued) {
        pollUntilFreshScan(serverId, qc, baseline);
      }
      qc.invalidateQueries({ queryKey: ['dashboard', serverId] });
    },
  });
}
