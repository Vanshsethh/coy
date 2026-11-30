import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../services/queryKeys';
import type { FeedResponse, SwipeDirection, SwipeResult } from '../../../types/profile.types';
import { discoverService } from '../services/discoverService';

interface SwipeVariables {
  profileId: string;
  direction: SwipeDirection;
}

export function useSwipeAction() {
  const queryClient = useQueryClient();

  return useMutation<SwipeResult, Error, SwipeVariables>({
    mutationFn: ({ profileId, direction }) => discoverService.swipe(profileId, direction),
    onSuccess: (result, variables) => {
      queryClient.setQueryData<FeedResponse>(queryKeys.discoverFeed, (old) => {
        if (!old) return old;
        return {
          ...old,
          profiles: old.profiles.filter((p) => p.id !== variables.profileId),
        };
      });

      if (result.matched) {
        queryClient.invalidateQueries({ queryKey: queryKeys.discoverMatches });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.discoverStats });
    },
  });
}

