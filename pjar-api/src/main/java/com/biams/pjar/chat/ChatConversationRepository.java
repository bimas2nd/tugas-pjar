package com.biams.pjar.chat;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ChatConversationRepository extends JpaRepository<ChatConversation, UUID> {

    @Query("SELECT c FROM ChatConversation c WHERE c.id IN " +
           "(SELECT p.conversationId FROM ConversationParticipant p WHERE p.userId = :userId) " +
           "ORDER BY c.createdAt DESC")
    List<ChatConversation> findByParticipantUserId(@Param("userId") UUID userId);

    @Query("SELECT c FROM ChatConversation c WHERE c.type = 'DIRECT' AND c.id IN " +
           "(SELECT p1.conversationId FROM ConversationParticipant p1 WHERE p1.userId = :user1) " +
           "AND c.id IN (SELECT p2.conversationId FROM ConversationParticipant p2 WHERE p2.userId = :user2)")
    Optional<ChatConversation> findDirectConversation(@Param("user1") UUID user1, @Param("user2") UUID user2);
}
