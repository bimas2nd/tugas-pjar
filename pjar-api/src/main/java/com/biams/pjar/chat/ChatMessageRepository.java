package com.biams.pjar.chat;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.UUID;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {
    Page<ChatMessage> findByConversationIdOrderByCreatedAtDesc(UUID conversationId, Pageable pageable);

    @Query("SELECT m FROM ChatMessage m WHERE m.messageType = 'FILE' AND m.conversationId IN " +
           "(SELECT p.conversationId FROM ConversationParticipant p WHERE p.userId = :userId) " +
           "AND m.senderId <> :userId ORDER BY m.createdAt DESC")
    List<ChatMessage> findFileMessagesByReceiver(@Param("userId") UUID userId);
}
