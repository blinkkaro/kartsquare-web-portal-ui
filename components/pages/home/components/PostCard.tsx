import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardMedia,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
  useTheme,
} from "@mui/material";
import { DeleteOutline, FavoriteBorderOutlined, Favorite } from "@mui/icons-material";
import toast from "react-hot-toast";
import { openDrawer } from "@/features/ui/profileDrawerSlice";
import type { Posts } from "@/services/post/postInterfaces";
import { COLORS } from "@/constants/colors";
import { useTranslate } from "@/hooks/useTranslate";
import { useLikePost } from "@/hooks/usePosts";
import { selectIsAuthenticated } from "@/features/ui/authSlice";
import { openLoginModal } from "@/features/ui/loginModalSlice";
import { useDeletePost } from "@/hooks/useDeletePost";
import { useHydrated } from "@/hooks/useHydrated";
import { errorMessage } from "@/lib/http/errorMessage";
import { getUserId } from "@/utils/auth";
import PostComment from "./PostComment";

const PostCard = ({ post }: { post: Posts }) => {
  const theme = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const { t } = useTranslate();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [pendingAction, setPendingAction] = useState<"like" | "comment" | null>(null);

  const likeMutation = useLikePost(post.id);
  const { mutate: like } = likeMutation;
  const deleteMutation = useDeletePost();
  const [confirmDelete, setConfirmDelete] = useState(false);
  // Read the signed-in user after hydration so the server and first client render match.
  const hydrated = useHydrated();
  const isOwnPost = hydrated && !!post.user_id && getUserId() === post.user_id;

  const handleDelete = () => {
    deleteMutation.mutate(post.id, {
      onSuccess: () => {
        setConfirmDelete(false);
        toast.success("Post deleted");
      },
      onError: (error) =>
        toast.error(errorMessage(error, "Could not delete the post. Please try again.")),
    });
  };

  const handleLike = () => {
    if (!isAuthenticated) {
      setPendingAction("like");
      dispatch(openLoginModal());
      return;
    }
    likeMutation.mutate();
  };

  const handleOpenComments = () => {
    if (!isAuthenticated) {
      setPendingAction("comment");
      dispatch(openLoginModal());
      return;
    }
    setIsCommentModalOpen(true);
  };

  // After signing in from the login modal, finish the like or comment the user started, once.
  useEffect(() => {
    if (!isAuthenticated || !pendingAction) return;
    /* eslint-disable react-hooks/set-state-in-effect -- one-shot follow-up to a sign-in, not derived state */
    if (pendingAction === "like") like();
    else setIsCommentModalOpen(true);
    setPendingAction(null);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [isAuthenticated, pendingAction, like]);

  return (
    <Card sx={{ boxShadow: "none", background: "transparent" }}>
      <Box
        sx={{
          flex: { md: 1 },
          minWidth: { md: 0 },
          borderRadius: 5,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            py: 0,
            px: 2,
          }}
        >
          <Box
            sx={{ display: "flex", alignItems: "center", gap: 1, cursor: "pointer" }}
            onClick={() =>
              dispatch(
                openDrawer({
                  userId: post.user_id,
                  role: post.upload_user_type,
                  username: post.user.username,
                }),
              )
            }
          >
            <Avatar
              sx={{
                cursor: "pointer",
                width: 40,
                height: 40,
                border: "2px solid white",
                mb: 1,
              }}
              src={post.user.profile_pic || ""}
              alt={post.user.business_name}
            />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {post.user.business_name}
            </Typography>
          </Box>
          {isOwnPost && (
            <IconButton aria-label="Delete post" onClick={() => setConfirmDelete(true)}>
              <DeleteOutline />
            </IconButton>
          )}
          {/* <Box
            sx={{
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              borderRadius: "50%",
              width: 40,
              height: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <BookmarkBorder
              sx={{
                fontSize: 24,
                color: COLORS.TEXT.PRIMARY_DARK,
              }}
            />
          </Box> */}
        </Box>
        <Box
          sx={{
            width: "100%",
            height: { xs: "50vh", md: "60vh" },
            backgroundColor: "#000",
            borderRadius: 5,
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {/* Blurred background image */}
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage: `url(${post.media_urls})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              filter: "blur(20px)",
              transform: "scale(1.1)",
              opacity: 0.6,
            }}
          />
          {/* Dark overlay */}
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.4)",
            }}
          />
          {/* Main image */}
          <CardMedia
            component="img"
            image={post.media_urls}
            loading="lazy"
            alt="Post Media"
            sx={{
              objectFit: "contain",
              width: "100%",
              height: "100%",
              maxHeight: "100%",
              position: "relative",
              zIndex: 1,
            }}
          />
        </Box>
      </Box>

      {/* bottom icons */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          alignItems: "center",
          py: 1,
          px: 2,
        }}
      >
        <Box onClick={handleLike} sx={{ cursor: "pointer", position: "relative" }}>
          {post.is_liked ? (
            <Favorite
              sx={{
                cursor: "pointer",
                fontSize: 30,
                color: "#ff0042",
              }}
            />
          ) : (
            <FavoriteBorderOutlined
              sx={{
                cursor: "pointer",
                fontSize: 30,
                color:
                  theme.palette.mode === "dark"
                    ? COLORS.TEXT.PRIMARY_DARK
                    : COLORS.TEXT.PRIMARY_LIGHT,
              }}
            />
          )}
          {post.likes_count > 0 && (
            <Typography
              variant="caption"
              sx={{
                position: "absolute",
                bottom: -10,
                left: "50%",
                transform: "translateX(-50%)",
                fontSize: "0.75rem",
                color:
                  theme.palette.mode === "dark"
                    ? COLORS.TEXT.PRIMARY_DARK
                    : COLORS.TEXT.PRIMARY_LIGHT,
                fontWeight: 600,
              }}
            >
              {post.likes_count}
            </Typography>
          )}
        </Box>
        <Box onClick={handleOpenComments} sx={{ cursor: "pointer", position: "relative" }}>
          <Image
            src={theme.palette.mode === "dark" ? "/icons/darkThemeChat.svg" : "/icons/chat.svg"}
            alt="comment"
            width={25}
            height={25}
          />
          {post.comments_count > 0 && (
            <Typography
              variant="caption"
              sx={{
                position: "absolute",
                bottom: -10,
                left: "50%",
                transform: "translateX(-50%)",
                fontSize: "0.75rem",
                color:
                  theme.palette.mode === "dark"
                    ? COLORS.TEXT.PRIMARY_DARK
                    : COLORS.TEXT.PRIMARY_LIGHT,
                fontWeight: 600,
              }}
            >
              {post.comments_count}
            </Typography>
          )}
        </Box>
        {/* <Box sx={{ cursor: "pointer" }}>
          <Image
            src={
              theme.palette.mode === "dark"
                ? "/icons/darkThemeShare.svg"
                : "/icons/share.svg"
            }
            alt="share"
            width={25}
            height={25}
          />
        </Box> */}
        <Box
          sx={{
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 0.5,
          }}
        ></Box>
      </Box>
      {post.caption && (
        <Box sx={{ mt: 1, px: 2, pb: 2 }}>
          <Typography
            variant="body2"
            sx={{
              color:
                theme.palette.mode === "dark"
                  ? COLORS.TEXT.PRIMARY_DARK
                  : COLORS.TEXT.PRIMARY_LIGHT,
              overflow: "hidden",
              textOverflow: "ellipsis",
              display: "-webkit-box",
              WebkitLineClamp: isExpanded ? "unset" : 2,
              WebkitBoxOrient: "vertical",
              lineHeight: 1.5,
            }}
          >
            {post.caption}
          </Typography>
          {post.caption.length > 100 && (
            <Typography
              variant="body2"
              component="span"
              onClick={() => setIsExpanded(!isExpanded)}
              sx={{
                color:
                  theme.palette.mode === "dark"
                    ? COLORS.TEXT.SECONDARY_DARK
                    : COLORS.TEXT.SECONDARY_LIGHT,
                cursor: "pointer",
                fontWeight: 500,
                "&:hover": {
                  textDecoration: "underline",
                },
              }}
            >
              {isExpanded ? t("less") : t("more")}
            </Typography>
          )}
        </Box>
      )}

      {/* Comment Modal */}
      <PostComment
        open={isCommentModalOpen}
        onClose={() => setIsCommentModalOpen(false)}
        post={post}
      />
      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <DialogTitle>Delete this post?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            It will be removed from your profile and the feed. This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(false)}>Cancel</Button>
          <Button color="error" onClick={handleDelete} disabled={deleteMutation.isPending}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
};

export default PostCard;
