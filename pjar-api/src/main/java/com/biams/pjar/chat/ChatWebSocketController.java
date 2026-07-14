package com.biams.pjar.chat;

import com.biams.pjar.user.User;
import com.biams.pjar.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Controller
@RequiredArgsConstructor
public class ChatWebSocketController {

    private final SimpMessagingTemplate messagingTemplate;
    private final ChatMessageRepository messageRepository;
    private final ChatConversationRepository conversationRepository;
    private final ConversationParticipantRepository participantRepository;
    private final UserRepository userRepository;
    private final com.biams.pjar.notification.NotificationService notificationService;

    @MessageMapping("/chat.send")
    public void sendMessage(Map<String, String> payload, Authentication auth) {
        String conversationIdStr = payload.get("conversationId");
        String content = payload.get("content");
        if (conversationIdStr == null || content == null || content.isBlank()) return;

        UUID convId = UUID.fromString(conversationIdStr);
        String senderEmail = auth.getName();
        Optional<User> senderOpt = userRepository.findByEmail(senderEmail);
        if (senderOpt.isEmpty()) return;
        User sender = senderOpt.get();

        Optional<ChatConversation> convOpt = conversationRepository.findById(convId);
        if (convOpt.isEmpty()) return;

        ChatMessage msg = new ChatMessage();
        msg.setConversationId(convId);
        msg.setSenderId(sender.getId());
        msg.setContent(content);
        msg.setMessageType(ChatMessage.MessageType.TEXT);
        msg = messageRepository.save(msg);

        Map<String, Object> out = Map.of(
            "id", msg.getId().toString(),
            "senderId", sender.getId().toString(),
            "senderEmail", sender.getEmail(),
            "senderName", sender.getFullName(),
            "content", msg.getContent(),
            "messageType", "TEXT",
            "conversationId", convId.toString(),
            "createdAt", msg.getCreatedAt().toString()
        );

        for (ConversationParticipant participant : participantRepository.findByConversationId(convId)) {
            Optional<User> pu = userRepository.findById(participant.getUserId());
            pu.ifPresent(u -> {
                messagingTemplate.convertAndSendToUser(u.getEmail(), "/queue/messages", out);
                if (!u.getId().equals(sender.getId())) {
                    notificationService.sendChatNotification(u.getEmail(), sender.getFullName(), convId.toString(), content);
                }
            });
        }
    }

    @MessageMapping("/chat.typing")
    public void typingIndicator(Map<String, String> payload, Authentication auth) {
        String conversationIdStr = payload.get("conversationId");
        if (conversationIdStr == null) return;

        UUID convId = UUID.fromString(conversationIdStr);
        String senderEmail = auth.getName();
        Optional<User> senderOpt = userRepository.findByEmail(senderEmail);
        if (senderOpt.isEmpty()) return;

        Map<String, Object> out = Map.of(
            "type", "TYPING",
            "conversationId", convId.toString(),
            "userId", senderOpt.get().getId().toString(),
            "senderName", senderOpt.get().getFullName()
        );

        for (ConversationParticipant participant : participantRepository.findByConversationId(convId)) {
            if (!participant.getUserId().equals(senderOpt.get().getId())) {
                Optional<User> pu = userRepository.findById(participant.getUserId());
                pu.ifPresent(u -> messagingTemplate.convertAndSendToUser(u.getEmail(), "/queue/messages", out));
            }
        }
    }
}
