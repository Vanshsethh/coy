import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../services/queryKeys';
import { discoverService } from '../../discover/services/discoverService';

export function useMatches() {
  return useQuery({
    queryKey: queryKeys.discoverMatches,
    queryFn: () => discoverService.getMatches(),
  });
}

