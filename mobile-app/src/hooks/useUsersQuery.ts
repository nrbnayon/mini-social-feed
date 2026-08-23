import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { userService } from "@/services/user.service";
import { useAuth } from "@/store/auth.store";
import type { SuggestedUser, User } from "@/types";

export const userKeys = {
  all: ["users"] as const,
  suggestions: () => ["users", "suggestions"] as const,
  following: () => ["users", "following"] as const,
  profile: (idOrUsername: string) => ["users", "profile", idOrUsername] as const,
};

/**
 * Query hook to fetch suggested creators to follow.
 */
export function useSuggestionsQuery(limit = 20) {
  const token = useAuth((s) => s.token);
  return useQuery({
    queryKey: userKeys.suggestions(),
    queryFn: () => userService.getSuggestions(limit),
    enabled: Boolean(token),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Query hook to fetch users currently followed by the logged-in user.
 */
export function useFollowingQuery() {
  const token = useAuth((s) => s.token);
  return useQuery({
    queryKey: userKeys.following(),
    queryFn: () => userService.getFollowing(),
    enabled: Boolean(token),
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Query hook to fetch full user profile by ID or username from the server.
 */
export function useUserProfileQuery(idOrUsername?: string) {
  const token = useAuth((s) => s.token);
  return useQuery({
    queryKey: userKeys.profile(idOrUsername || ""),
    queryFn: () => userService.getProfile(idOrUsername!),
    enabled: Boolean(token && idOrUsername),
    staleTime: 1000 * 30,
  });
}

/**
 * Mutation hook to follow/unfollow a user with optimistic cache updates.
 */
export function useToggleFollowMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ userId }: { userId: string; name?: string }) =>
      userService.toggleFollow(userId),

    onMutate: async ({ userId }) => {
      await qc.cancelQueries({ queryKey: userKeys.all });

      // 1. Optimistically update suggestions cache
      const prevSuggestions = qc.getQueryData<SuggestedUser[]>(userKeys.suggestions());
      if (prevSuggestions) {
        qc.setQueryData<SuggestedUser[]>(
          userKeys.suggestions(),
          prevSuggestions.map((u) =>
            (u.id === userId || u._id === userId)
              ? { ...u, isFollowing: !u.isFollowing }
              : u
          )
        );
      }

      // 2. Optimistically update following list cache
      const prevFollowing = qc.getQueryData<SuggestedUser[]>(userKeys.following());
      if (prevFollowing) {
        const alreadyInFollowing = prevFollowing.some((u) => (u.id === userId || u._id === userId));
        if (alreadyInFollowing) {
          qc.setQueryData<SuggestedUser[]>(
            userKeys.following(),
            prevFollowing.filter((u) => (u.id !== userId && u._id !== userId))
          );
        }
      }

      // 3. Optimistically update profile cache
      const prevProfile = qc.getQueryData<User & { isFollowing: boolean }>(
        userKeys.profile(userId)
      );
      if (prevProfile) {
        qc.setQueryData(userKeys.profile(userId), {
          ...prevProfile,
          isFollowing: !prevProfile.isFollowing,
          followers: prevProfile.isFollowing
            ? Math.max(0, (prevProfile.followers || 1) - 1)
            : (prevProfile.followers || 0) + 1,
        });
      }

      return { prevSuggestions, prevFollowing, prevProfile };
    },

    onSuccess: (result, { userId }) => {
      // Re-sync suggestions, following and profile caches
      qc.invalidateQueries({ queryKey: userKeys.suggestions() });
      qc.invalidateQueries({ queryKey: userKeys.following() });
      qc.invalidateQueries({ queryKey: userKeys.profile(userId) });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },

    onError: (_err, { userId }, context) => {
      if (context?.prevSuggestions) {
        qc.setQueryData(userKeys.suggestions(), context.prevSuggestions);
      }
      if (context?.prevFollowing) {
        qc.setQueryData(userKeys.following(), context.prevFollowing);
      }
      if (context?.prevProfile) {
        qc.setQueryData(userKeys.profile(userId), context.prevProfile);
      }
    },
  });
}
