import { apiClient } from '../../../services/api';
import type { ApiSuccessResponse } from '../../../types/api.types';
import type {
  ChatMessage,
  CreateProfileInput,
  DiscoverStats,
  FeedResponse,
  MatchItem,
  Profile,
  SwipeDirection,
  SwipeResult,
} from '../../../types/profile.types';

export const discoverService = {
  async getFeed(limit = 36, cursor?: string): Promise<FeedResponse> {
    const res = await apiClient.get<ApiSuccessResponse<FeedResponse>>('/discover/feed', {
      params: { limit, ...(cursor ? { cursor } : {}) },
    });
    return res.data.data;
  },

  async swipe(profileId: string, direction: SwipeDirection): Promise<SwipeResult> {
    const res = await apiClient.post<ApiSuccessResponse<SwipeResult>>('/discover/swipe', {
      profileId,
      direction,
    });
    return res.data.data;
  },

  async getMatches(): Promise<MatchItem[]> {
    const res = await apiClient.get<ApiSuccessResponse<{ matches: MatchItem[] }>>(
      '/discover/matches'
    );
    return res.data.data.matches;
  },

  async getStats(): Promise<DiscoverStats> {
    const res = await apiClient.get<ApiSuccessResponse<DiscoverStats>>('/discover/stats');
    return res.data.data;
  },

  async resetDemo(): Promise<void> {
    await apiClient.post('/discover/reset');
  },

  async createProfile(input: CreateProfileInput): Promise<Profile> {
    const res = await apiClient.post<ApiSuccessResponse<{ profile: Profile }>>(
      '/discover/profiles',
      input
    );
    return res.data.data.profile;
  },

  async getMatchMessages(matchId: string): Promise<ChatMessage[]> {
    const res = await apiClient.get<ApiSuccessResponse<{ messages: ChatMessage[] }>>(
      `/discover/matches/${matchId}/messages`
    );
    return res.data.data.messages;
  },

  async sendMatchMessage(matchId: string, text: string): Promise<ChatMessage[]> {
    const res = await apiClient.post<ApiSuccessResponse<{ messages: ChatMessage[] }>>(
      `/discover/matches/${matchId}/messages`,
      { text }
    );
    return res.data.data.messages;
  },
};

