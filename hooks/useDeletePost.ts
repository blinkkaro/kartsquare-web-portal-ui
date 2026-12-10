import { type InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import { deletePost } from "@/services/post/deletePost";
import type { GetPostsResponse } from "@/services/post/postInterfaces";

type FeedCache = InfiniteData<GetPostsResponse> | GetPostsResponse | undefined;

const withoutPost = (old: FeedCache, postId: string): FeedCache => {
  if (!old) return old;
  if ("pages" in old) {
    return {
      ...old,
      pages: old.pages.map((page) => ({
        ...page,
        posts: page.posts.filter((p) => p.id !== postId),
      })),
    };
  }
  return { ...old, posts: old.posts.filter((p) => p.id !== postId) };
};

/** Delete one of your own posts and take it out of every cached feed and reel list. */
export const useDeletePost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deletePost,
    onSuccess: (_data, postId) => {
      queryClient.setQueriesData<FeedCache>({ queryKey: ["posts"] }, (old) =>
        withoutPost(old, postId),
      );
      queryClient.setQueriesData<FeedCache>({ queryKey: ["reels"] }, (old) =>
        withoutPost(old, postId),
      );
    },
  });
};
