import { useQuery } from '@tanstack/react-query';

// API
import { getMoodTrends } from '../api/moodsAPI';

// CONSTANT
import { MOOD_TREND_QUERY_KEY } from '../api/constants/moodTrendQueryKey';

const useMoodTrendsData = (timeframe: string) => {
  return useQuery({
    queryKey: [MOOD_TREND_QUERY_KEY, timeframe],
    queryFn: () => getMoodTrends(timeframe),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export { useMoodTrendsData, MOOD_TREND_QUERY_KEY };
