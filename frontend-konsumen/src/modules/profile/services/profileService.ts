import { USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockState } from '../../../shared/services/mockDb';
import type { ProfileSettings, UpdateProfileInput, User } from '../../../shared/types/entities';

export const profileService = {
  async updateProfile(input: UpdateProfileInput): Promise<User> {
    if (!USE_MOCK) {
      const user = await apiRequest<User>('/users/me', { method: 'PATCH', body: input });
      mockState.currentUser = user;
      return clone(user);
    }
    await mockDelay(420);
    mockState.currentUser = { ...mockState.currentUser, ...input };
    if (mockState.session) mockState.session.user = clone(mockState.currentUser);
    return clone(mockState.currentUser);
  },

  async getSettings(): Promise<ProfileSettings> {
    if (!USE_MOCK) return apiRequest<ProfileSettings>('/users/me/settings');
    await mockDelay(180);
    return clone(mockState.settings);
  },

  async updateSettings(input: Partial<ProfileSettings>): Promise<ProfileSettings> {
    if (!USE_MOCK) return apiRequest<ProfileSettings>('/users/me/settings', { method: 'PATCH', body: input });
    await mockDelay(260);
    mockState.settings = { ...mockState.settings, ...input };
    return clone(mockState.settings);
  },
};
