"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Box, Typography, useTheme, useMediaQuery, Paper } from "@mui/material";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
// eslint-disable-next-line no-restricted-imports -- legacy: chat calls the API directly; move to services/chat in its own PR
import axios from "axios";
import { useSocket } from "@/contexts/SocketContext";
import type { Conversation } from "@/services/chat/chatInterface";
import { useAppSelector } from "@/store/hooks";
// Sub-components to be created
import ConversationList from "./components/ConversationList";
import ChatWindow from "./components/ChatWindow";

const API_URL = process.env.NEXT_PUBLIC_API_URL as string;

/** A conversation as GET /chat/conversations lists it (the list and window read more fields). */
interface ChatConversation extends Conversation {
  unread_count?: number;
}

export default function ChatView() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { token, user } = useAppSelector((state) => state.auth);
  const { socket, isConnected } = useSocket();
  const searchParams = useSearchParams();
  const initialConversationId = searchParams.get("conversationId");

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<ChatConversation | null>(null);

  useEffect(() => {
    if (token) {
      fetchConversations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- legacy, kept as is to avoid changing behaviour; fix in its own PR
  }, [token]);

  // Listen to new messages to update the conversation list snippet/unread count
  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleNewMessage = (_message: unknown) => {
      // Re-fetch conversations to get updated unread counts and latest messages
      // Alternatively, we could optimistically update the state
      fetchConversations();
    };

    socket.on("new_chat_message", handleNewMessage);

    return () => {
      socket.off("new_chat_message", handleNewMessage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- legacy, kept as is to avoid changing behaviour; fix in its own PR
  }, [socket, isConnected]);

  const fetchConversations = async () => {
    try {
      const res = await axios.get(`${API_URL}/chat/conversations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.status === "success") {
        const fetchedConversations = res.data.data;
        setConversations(fetchedConversations);

        // If there is an initial conversation ID in URL and we haven't selected anything yet
        if (initialConversationId && !selectedConversation) {
          const conv = fetchedConversations.find(
            (c: ChatConversation) => c.id === initialConversationId,
          );
          if (conv) {
            handleSelectConversation(conv);
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch conversations", err);
    }
  };

  const handleSelectConversation = (conv: ChatConversation) => {
    setSelectedConversation(conv);
    // Mark as read when selected
    if ((conv.unread_count ?? 0) > 0 && token) {
      axios
        .patch(
          `${API_URL}/chat/conversations/${conv.id}/read`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        )
        .then(() => fetchConversations())
        .catch(console.error);
    }
  };

  return (
    <Box
      sx={{
        p: isMobile ? 0 : 3,
        height: "var(--screen-h)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box sx={{ mb: 2, display: isMobile ? "none" : "flex", alignItems: "center" }}>
        <Typography variant="h4" fontWeight={700} color="text.primary">
          Chat
        </Typography>
        <Box
          sx={{
            ml: 2,
            px: 2,
            py: 0.5,
            bgcolor: "rgba(59, 94, 219, 0.1)",
            color: "#3B5EDB",
            borderRadius: 3,
            fontSize: "0.875rem",
            fontWeight: 600,
          }}
        >
          Messages
        </Box>
      </Box>

      <Paper
        elevation={0}
        sx={{
          flex: 1,
          display: "flex",
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: isMobile ? 0 : 2,
          overflow: "hidden",
        }}
      >
        {/* Conversation List Sidebar */}
        {(!isMobile || !selectedConversation) && (
          <Box
            sx={{
              width: isMobile ? "100%" : 350,
              borderRight: `1px solid ${theme.palette.divider}`,
            }}
          >
            <ConversationList
              conversations={conversations}
              onSelect={handleSelectConversation}
              selectedId={selectedConversation?.id}
              currentUserId={user?.id}
            />
          </Box>
        )}

        {/* Chat Window */}
        {(!isMobile || selectedConversation) && (
          <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
            {selectedConversation ? (
              <ChatWindow
                conversation={selectedConversation}
                currentUserId={user?.id || ""}
                token={token || null}
                socket={socket}
                onBack={() => isMobile && setSelectedConversation(null)}
                API_URL={API_URL}
              />
            ) : (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  flex: 1,
                  p: 4,
                }}
              >
                <Box sx={{ p: 4, bgcolor: "#F0F4FF", borderRadius: "50%", mb: 3 }}>
                  <ForumOutlinedIcon sx={{ fontSize: 80, color: "#3B5EDB", opacity: 0.9 }} />
                </Box>
                <Typography variant="h6" color="text.primary" fontWeight={600} gutterBottom>
                  Your Messages
                </Typography>
                <Typography color="text.secondary" textAlign="center" sx={{ maxWidth: 300 }}>
                  Select a conversation from the list to start chatting or send a new message.
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </Paper>
    </Box>
  );
}
