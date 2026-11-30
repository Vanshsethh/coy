import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../services/queryKeys';
import { discoverService } from '../services/discoverService';

export function useDiscoverFeed() {
  return useQuery({
    queryKey: queryKeys.discoverFeed,
    queryFn: () => discoverService.getFeed(36),
  });
}

