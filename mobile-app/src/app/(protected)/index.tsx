import React, { useState, useMemo, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  Platform,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import type { Post } from "@/types";
import { useAppTheme } from "@/context/ThemeContext";
import { usePostsQuery } from "@/hooks/usePostsQuery";
import { useNotificationsQuery } from "@/hooks/useNotificationsQuery";
import { useFollowingQuery } from "@/hooks/useUsersQuery";
import { useAuth } from "@/store/auth.store";
import { PostCard } from "@/components/feed/PostCard";
import { CommentSheet } from "@/components/comments/CommentSheet";
import { ShareModal } from "@/components/feed/ShareModal";
import { Avatar } from "@/components/Shared/Avatar";
import { Input } from "@/components/ui/input";
import { FeedSkeletonList } from "@/components/Skeleton";
import { Gradients } from "@/constants/theme";
import { appShadow } from "@/lib/utils";
import { AppHeader } from "@/components/ui/AppHeader";
import {
  Bell,
  Search,
  SearchX,
  CheckCircle2,
  SquarePen,
  Users,
  MessageCircleHeart,
} from "lucide-react-native";

const PAGE_SIZE = 5;

export default function FeedScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const currentUser = useAuth((s) => s.user);

  // ── TanStack Query: posts, notifications & following ───────────────────────
  const {
    data: postsData,
    isLoading,
    isRefetching,
    refetch,
  } = usePostsQuery();
  const { data: notifData } = useNotificationsQuery();
  const { data: followingUsers = [] } = useFollowingQuery();

  const posts = postsData?.items ?? [];
  const unreadNotificationsCount = notifData?.unreadCount ?? 0;

  // Set of user IDs followed by current user
  const followingIdsSet = useMemo(() => {
    return new Set(followingUsers.map((u) => u.id || u._id));
  }, [followingUsers]);

  // ── Tabs & search ──────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<"forYou" | "following">("forYou");
  const [searchQuery, setSearchQuery] = useState("");

  // Pagination state (infinite scroll)
  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Modals state
  const [commentPost, setCommentPost] = useState<Post | null>(null);
  const [sharePost, setSharePost] = useState<Post | null>(null);

  // Reset pagination when active tab or search query changes
  useEffect(() => {
    setPage(1);
  }, [activeTab, searchQuery]);

  // Filtered posts based on activeTab & searchQuery
  const filteredPosts = useMemo(() => {
    let result = posts;

    // Following tab: ONLY show posts by users you follow
    if (activeTab === "following") {
      result = result.filter((p) => {
        const uId = p.userId || p.author?.id || "";
        return followingIdsSet.has(uId);
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase().replace(/^@/, "");
      result = result.filter((p) => {
        const u = (p.username || p.author?.username || "").toLowerCase();
        const name = (p.name || "").toLowerCase();
        const content = (p.content || "").toLowerCase();
        return u.includes(q) || name.includes(q) || content.includes(q);
      });
    }

    return result;
  }, [posts, activeTab, searchQuery, followingIdsSet]);

  // Paginated visible posts for infinite scroll
  const visiblePosts = useMemo(() => {
    return filteredPosts.slice(0, page * PAGE_SIZE);
  }, [filteredPosts, page]);

  const hasMore = visiblePosts.length < filteredPosts.length;

  const handleRefresh = async () => {
    setPage(1);
    await refetch();
  };

  const handleLoadMore = () => {
    if (isLoadingMore || !hasMore || isLoading) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setPage((prev) => prev + 1);
      setIsLoadingMore(false);
    }, 350);
  };

  // Scrollable Header that scrolls naturally with the feed
  const listHeader = useMemo(
    () => (
      <View className="pt-2">
        {/* 1. Search Bar */}
        <Input
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search posts or @username..."
          leftIcon={<Search size={18} color={colors.text3} />}
          clearable
          onClear={() => setSearchQuery("")}
          inputHeight={44}
          containerClassName="px-4 mb-2"
        />

        {/* 2. Small Left-Aligned Text Format Tabs: For You / Following */}
        <View className="px-5 mb-2.5 flex-row items-center gap-6">
          {/* For you */}
          <TouchableOpacity
            onPress={() => setActiveTab("forYou")}
            activeOpacity={0.7}
            className="py-1 items-center"
          >
            <Text
              style={{
                color:
                  activeTab === "forYou"
                    ? isDark
                      ? "#FFFFFF"
                      : colors.text
                    : colors.text3,
                fontSize: 13.5,
                fontWeight: activeTab === "forYou" ? "800" : "500",
              }}
            >
              For you
            </Text>
            {activeTab === "forYou" && (
              <View
                style={{
                  backgroundColor: colors.brand,
                  height: 2.5,
                  borderRadius: 2,
                  marginTop: 3,
                  width: "100%",
                }}
              />
            )}
          </TouchableOpacity>

          {/* Following */}
          <TouchableOpacity
            onPress={() => setActiveTab("following")}
            activeOpacity={0.7}
            className="py-1 items-center"
          >
            <Text
              style={{
                color:
                  activeTab === "following"
                    ? isDark
                      ? "#FFFFFF"
                      : colors.text
                    : colors.text3,
                fontSize: 13.5,
                fontWeight: activeTab === "following" ? "800" : "500",
              }}
            >
              Following
            </Text>
            {activeTab === "following" && (
              <View
                style={{
                  backgroundColor: colors.brand,
                  height: 2.5,
                  borderRadius: 2,
                  marginTop: 3,
                  width: "100%",
                }}
              />
            )}
          </TouchableOpacity>
        </View>

        {/* 3. Quick Create Post Entry Card */}
        <TouchableOpacity
          onPress={() => router.push("/(protected)/create-post" as any)}
          activeOpacity={0.85}
          style={{
            backgroundColor: colors.surface,
            borderColor: isDark ? "rgba(99, 102, 241, 0.22)" : colors.border,
          }}
          className={`mx-4 mb-2.5 p-3 rounded-lg border flex-row items-center justify-between ${appShadow}`}
        >
          <View className="flex-row items-center flex-1 mr-3">
            <Avatar
              src={currentUser?.avatar}
              size={38}
              gradientBorder={true}
              name={currentUser?.name || "User"}
            />
            <Text
              style={{ color: colors.text3 }}
              className="text-xs font-medium ml-3 flex-1"
              numberOfLines={1}
            >
              What's on your mind, {currentUser?.name?.split(" ")[0] || "there"}?
            </Text>
          </View>

          <LinearGradient
            colors={Gradients.brand}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 7.5,
              borderRadius: 10,
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
            }}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 12.5, fontWeight: "700" }}>
              Post
            </Text>
            <SquarePen size={13} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    ),
    [searchQuery, activeTab, colors, isDark, currentUser]
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
    >
      {/* 🌟 1. Top Navigation Header */}
      <AppHeader
        title="MiniSocial"
        icon={
          <LinearGradient
            colors={Gradients.brand}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MessageCircleHeart size={18} color="#FFFFFF" />
          </LinearGradient>
        }
      />

      {/* 📜 Feed Posts List */}
      <FlatList
        data={visiblePosts}
        keyExtractor={(item) => item.id || item._id || String(Math.random())}
        ListHeaderComponent={listHeader}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onCommentPress={(p) => setCommentPost(p)}
            onSharePress={(p) => setSharePost(p)}
          />
        )}
        contentContainerStyle={{
          maxWidth: 680,
          width: "100%",
          alignSelf: "center",
          paddingBottom: insets.bottom + 80,
        }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor={colors.brand}
            colors={[colors.brand]}
          />
        }
        ListFooterComponent={
          isLoadingMore ? (
            <View className="py-5 items-center justify-center">
              <ActivityIndicator size="small" color={colors.brand} />
            </View>
          ) : !hasMore && visiblePosts.length > 0 ? (
            <View className="py-6 items-center flex-row justify-center gap-1.5 opacity-60">
              <CheckCircle2 size={14} color={colors.text3} />
              <Text
                style={{ color: colors.text3 }}
                className="text-xs font-medium"
              >
                You're all caught up
              </Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          isLoading ? (
            <FeedSkeletonList count={4} />
          ) : (
            <View className="px-6 py-12 items-center">
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: colors.surface2,
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 12,
                }}
              >
                {activeTab === "following" ? (
                  <Users size={26} color={colors.text3} />
                ) : (
                  <SearchX size={26} color={colors.text3} />
                )}
              </View>
              <Text
                style={{ color: colors.text }}
                className="text-base font-bold text-center mb-1"
              >
                {activeTab === "following" ? "No following posts yet" : "No posts found"}
              </Text>
              <Text
                style={{ color: colors.text3 }}
                className="text-sm text-center mb-4"
              >
                {searchQuery
                  ? `No posts matching "${searchQuery}".`
                  : activeTab === "following"
                    ? "Follow more creators to see their latest updates here!"
                    : "No posts yet. Be the first to post!"}
              </Text>
              {activeTab === "following" && !searchQuery ? (
                <TouchableOpacity
                  onPress={() => router.push("/(protected)/explore" as any)}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={Gradients.brand}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      paddingVertical: 10,
                      paddingHorizontal: 22,
                      borderRadius: 25,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "700" }}
                    >
                      Discover Creators ✨
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              ) : searchQuery.length > 0 ? (
                <TouchableOpacity
                  onPress={() => setSearchQuery("")}
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  }}
                  className="px-4 py-2 rounded-lg border"
                >
                  <Text
                    style={{ color: colors.brand2 }}
                    className="text-xs font-semibold"
                  >
                    Clear Search
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )
        }
      />

      {/* 💬 Comments Bottom Sheet Modal */}
      {commentPost && (
        <CommentSheet
          post={posts.find((p) => (p.id || p._id) === (commentPost.id || commentPost._id)) || commentPost}
          onClose={() => setCommentPost(null)}
        />
      )}

      {/* 🔗 Share Sheet Modal */}
      {sharePost && (
        <ShareModal
          post={sharePost}
          onClose={() => setSharePost(null)}
        />
      )}
    </View>
  );
}
