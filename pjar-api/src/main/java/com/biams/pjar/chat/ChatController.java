package com.biams.pjar.chat;

import com.biams.pjar.user.User;
import com.biams.pjar.user.UserRepository;
import com.biams.pjar.file.File;
import com.biams.pjar.file.FileRepository;
import com.biams.pjar.presence.UserPresence;
import com.biams.pjar.presence.UserPresenceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final UserRepository userRepository;
    private final ChatConversationRepository conversationRepository;
    private final ConversationParticipantRepository participantRepository;
    private final ChatMessageRepository messageRepository;
    private final FileRepository fileRepository;
    private final UserPresenceRepository presenceRepository;
    private final SimpMessagingTemplate messagingTemplate;

    private User getUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping("/users")
    public ResponseEntity<?> searchUsers(@RequestParam("q") String query, Authentication auth) {
        User me = getUser(auth);
        List<User> users = userRepository.findByFullNameContainingIgnoreCase(query);
        users.removeIf(u -> u.getId().equals(me.getId()));
        List<Map<String, Object>> result = users.stream().map(u -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", u.getId());
            m.put("email", u.getEmail());
            m.put("fullName", u.getFullName());
            Optional<UserPresence> p = presenceRepository.findById(u.getId());
            m.put("isOnline", p.map(UserPresence::isOnline).orElse(false));
            return m;
        }).toList();
        return ResponseEntity.ok(Map.of("success", true, "users", result));
    }

    @GetMapping("/conversations")
    public ResponseEntity<?> getConversations(Authentication auth) {
        User me = getUser(auth);
        List<ChatConversation> convs = conversationRepository.findByParticipantUserId(me.getId());
        List<Map<String, Object>> result = convs.stream().map(c -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", c.getId());
            m.put("type", c.getType().name());
            m.put("name", c.getName());
            m.put("createdAt", c.getCreatedAt());

            List<ConversationParticipant> participants = participantRepository.findByConversationId(c.getId());
            List<Map<String, Object>> partList = participants.stream().map(p -> {
                Map<String, Object> pm = new HashMap<>();
                Optional<User> u = userRepository.findById(p.getUserId());
                u.ifPresent(user -> {
                    pm.put("id", user.getId());
                    pm.put("email", user.getEmail());
                    pm.put("fullName", user.getFullName());
                });
                Optional<UserPresence> pr = presenceRepository.findById(p.getUserId());
                pm.put("isOnline", pr.map(UserPresence::isOnline).orElse(false));
                return pm;
            }).toList();
            m.put("participants", partList);

            if (c.getType() == ChatConversation.ConversationType.DIRECT) {
                participants.stream()
                    .filter(p -> !p.getUserId().equals(me.getId()))
                    .findFirst().ifPresent(other -> {
                        Optional<User> ou = userRepository.findById(other.getUserId());
                        ou.ifPresent(u -> {
                            m.put("displayName", u.getFullName());
                            m.put("displayEmail", u.getEmail());
                        });
                    });
            }

            Page<ChatMessage> lastMsg = messageRepository.findByConversationIdOrderByCreatedAtDesc(c.getId(), PageRequest.of(0, 1));
            if (lastMsg.hasContent()) {
                ChatMessage msg = lastMsg.getContent().get(0);
                Map<String, Object> lm = new HashMap<>();
                lm.put("content", msg.getContent());
                lm.put("messageType", msg.getMessageType().name());
                lm.put("createdAt", msg.getCreatedAt());
                lm.put("senderId", msg.getSenderId());
                Optional<User> su = userRepository.findById(msg.getSenderId());
                lm.put("senderName", su.map(User::getFullName).orElse("Unknown"));
                m.put("lastMessage", lm);
            }
            return m;
        }).toList();
        return ResponseEntity.ok(Map.of("success", true, "conversations", result));
    }

    @PostMapping("/conversations")
    @Transactional
    public ResponseEntity<?> createConversation(@RequestBody Map<String, String> body, Authentication auth) {
        User me = getUser(auth);
        String targetEmail = body.get("targetEmail");
        Optional<User> targetOpt = userRepository.findByEmail(targetEmail);
        if (targetOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "User not found"));
        }
        User target = targetOpt.get();
        if (target.getId().equals(me.getId())) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Cannot chat with yourself"));
        }

        Optional<ChatConversation> existing = conversationRepository.findDirectConversation(me.getId(), target.getId());
        if (existing.isPresent()) {
            return ResponseEntity.ok(Map.of("success", true, "conversationId", existing.get().getId()));
        }

        ChatConversation conv = new ChatConversation(ChatConversation.ConversationType.DIRECT);
        conv = conversationRepository.save(conv);

        participantRepository.save(new ConversationParticipant(conv.getId(), me.getId()));
        participantRepository.save(new ConversationParticipant(conv.getId(), target.getId()));

        return ResponseEntity.ok(Map.of("success", true, "conversationId", conv.getId()));
    }

    @GetMapping("/conversations/{id}/messages")
    public ResponseEntity<?> getMessages(@PathVariable UUID id,
                                          @RequestParam(defaultValue = "0") int page,
                                          @RequestParam(defaultValue = "50") int size,
                                          Authentication auth) {
        User me = getUser(auth);
        if (!participantRepository.existsByConversationIdAndUserId(id, me.getId())) {
            return ResponseEntity.status(403).body(Map.of("success", false, "message", "Not a participant"));
        }
        Page<ChatMessage> msgs = messageRepository.findByConversationIdOrderByCreatedAtDesc(id, PageRequest.of(page, size));
        List<Map<String, Object>> result = msgs.getContent().stream().map(msg -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", msg.getId());
            m.put("senderId", msg.getSenderId());
            m.put("content", msg.getContent());
            m.put("messageType", msg.getMessageType().name());
            m.put("fileId", msg.getFileId());
            m.put("createdAt", msg.getCreatedAt());
            Optional<User> su = userRepository.findById(msg.getSenderId());
            m.put("senderName", su.map(User::getFullName).orElse("Unknown"));
            m.put("isMine", msg.getSenderId().equals(me.getId()));
            return m;
        }).toList();
        Collections.reverse(result);
        return ResponseEntity.ok(Map.of("success", true, "messages", result, "totalPages", msgs.getTotalPages()));
    }

    @PostMapping("/files/{fileId}/share")
    @Transactional
    public ResponseEntity<?> shareFile(@PathVariable UUID fileId,
                                       @RequestBody Map<String, String> body,
                                       Authentication auth) {
        User me = getUser(auth);
        String targetEmail = body.get("targetEmail");
        Optional<User> targetOpt = userRepository.findByEmail(targetEmail);
        if (targetOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "User not found"));
        }
        User target = targetOpt.get();

        Optional<File> fileOpt = fileRepository.findById(fileId);
        if (fileOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "File not found"));
        }

        Optional<ChatConversation> existing = conversationRepository.findDirectConversation(me.getId(), target.getId());
        ChatConversation conv;
        if (existing.isPresent()) {
            conv = existing.get();
        } else {
            conv = new ChatConversation(ChatConversation.ConversationType.DIRECT);
            conv = conversationRepository.save(conv);
            participantRepository.save(new ConversationParticipant(conv.getId(), me.getId()));
            participantRepository.save(new ConversationParticipant(conv.getId(), target.getId()));
        }

        ChatMessage msg = new ChatMessage();
        msg.setConversationId(conv.getId());
        msg.setSenderId(me.getId());
        msg.setContent("Shared a file: " + fileOpt.get().getOriginalName());
        msg.setMessageType(ChatMessage.MessageType.FILE);
        msg.setFileId(fileId);
        messageRepository.save(msg);

        Map<String, Object> out = Map.of(
            "id", msg.getId().toString(),
            "senderId", me.getId().toString(),
            "senderEmail", me.getEmail(),
            "senderName", me.getFullName(),
            "content", msg.getContent(),
            "messageType", "FILE",
            "conversationId", conv.getId().toString(),
            "fileId", fileId.toString(),
            "createdAt", msg.getCreatedAt().toString()
        );

        messagingTemplate.convertAndSendToUser(target.getEmail(), "/queue/messages", out);

        return ResponseEntity.ok(Map.of("success", true, "conversationId", conv.getId()));
    }

    @GetMapping("/shared")
    public ResponseEntity<?> getSharedFiles(Authentication auth) {
        User me = getUser(auth);
        List<ChatMessage> fileMessages = messageRepository.findFileMessagesByReceiver(me.getId());
        List<Map<String, Object>> result = fileMessages.stream().map(msg -> {
            Map<String, Object> m = new HashMap<>();
            m.put("messageId", msg.getId());
            m.put("content", msg.getContent());
            m.put("fileId", msg.getFileId());
            m.put("senderId", msg.getSenderId());
            m.put("createdAt", msg.getCreatedAt());
            Optional<User> su = userRepository.findById(msg.getSenderId());
            m.put("senderName", su.map(User::getFullName).orElse("Unknown"));
            Optional<File> f = msg.getFileId() != null ? fileRepository.findById(msg.getFileId()) : Optional.empty();
            f.ifPresent(file -> {
                m.put("fileName", file.getOriginalName());
                m.put("fileSize", file.getFileSize());
                m.put("mimeType", file.getMimeType());
            });
            return m;
        }).toList();
        return ResponseEntity.ok(Map.of("success", true, "sharedFiles", result));
    }
}
