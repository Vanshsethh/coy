import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../services/queryKeys';
import type { CreateProfileInput } from '../../../types/profile.types';
import { discoverService } from '../services/discoverService';

export function useCreateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateProfileInput) => discoverService.createProfile(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.discoverFeed });
      queryClient.invalidateQueries({ queryKey: queryKeys.discoverStats });
    },
  });
}

