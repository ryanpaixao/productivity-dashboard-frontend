import { useQuery } from '@tanstack/react-query';

// API
import { getPaginatedMoods } from '../api/moodsAPI';
import { MOOD_QUERY_KEY } from '../api/constants/moodQueryKey';

// The API returns only the signed-in user's moods.
const usePaginatedMoods = (page: number, limit = 15) => {
  return useQuery({
    queryKey: [MOOD_QUERY_KEY, page, limit],
    queryFn: () => getPaginatedMoods(page, limit),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export { usePaginatedMoods };
