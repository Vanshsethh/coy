import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../services/queryKeys';
import { discoverService } from '../../discover/services/discoverService';

export function useMatchMessages(matchId: string | null) {
  return useQuery({
    queryKey: queryKeys.matchMessages(matchId ?? ''),
    queryFn: () => discoverService.getMatchMessages(matchId!),
    enabled: Boolean(matchId),
  });
}

export function useSendMatchMessage(matchId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) => discoverService.sendMatchMessage(matchId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matchMessages(matchId) });
    },
  });
}

