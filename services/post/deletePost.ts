import { DELETE } from "@/services/api";
import { API_ENDPOINTS } from "./apiEndpoints";

/** Deletes one of the signed-in user's own posts (the API refuses anyone else's). */
export const deletePost = async (postId: string): Promise<void> => {
  await DELETE(API_ENDPOINTS.DELETE_POST(postId));
};
