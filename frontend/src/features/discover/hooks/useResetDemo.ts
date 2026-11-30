import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../services/queryKeys';
import { discoverService } from '../services/discoverService';

export function useResetDemo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => discoverService.resetDemo(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.discoverFeed });
      queryClient.invalidateQueries({ queryKey: queryKeys.discoverMatches });
      queryClient.invalidateQueries({ queryKey: queryKeys.discoverStats });
    },
  });
}

