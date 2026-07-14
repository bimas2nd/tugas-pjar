package com.biams.pjar.notification;

import com.biams.pjar.file.File;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public void sendUploadNotification(String userEmail, File file) {
        String destination = "/topic/notifications/" + userEmail.replaceAll("[^a-zA-Z0-9]", "_");

        Map<String, Object> payload = Map.of(
                "type", "UPLOAD_COMPLETE",
                "title", "Upload Complete",
                "message", file.getOriginalName() + " has been uploaded successfully.",
                "fileId", file.getId().toString(),
                "fileName", file.getOriginalName(),
                "isVideo", file.isVideo(),
                "fileSize", file.getFileSize(),
                "timestamp", System.currentTimeMillis()
        );

        try {
            messagingTemplate.convertAndSend(destination, payload);
            log.info("WebSocket notification sent to {}: {}", destination, file.getOriginalName());
        } catch (Exception e) {
            log.warn("Failed to send WebSocket notification: {}", e.getMessage());
        }
    }

    public void sendChatNotification(String userEmail, String senderName, String conversationId, String preview) {
        String destination = "/topic/notifications/" + userEmail.replaceAll("[^a-zA-Z0-9]", "_");

        Map<String, Object> payload = Map.of(
                "type", "CHAT_MESSAGE",
                "title", "New Message",
                "message", senderName + ": " + preview,
                "senderName", senderName,
                "conversationId", conversationId,
                "fileName", preview,
                "isVideo", false,
                "fileId", "",
                "fileSize", 0,
                "timestamp", System.currentTimeMillis()
        );

        try {
            messagingTemplate.convertAndSend(destination, payload);
            log.info("WebSocket chat notification sent to {}: {}", destination, senderName);
        } catch (Exception e) {
            log.warn("Failed to send chat notification: {}", e.getMessage());
        }
    }
}
