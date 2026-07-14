package com.biams.pjar.presence;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_presence")
public class UserPresence {

    @Id
    private UUID userId;

    @Column(nullable = false)
    private boolean isOnline;

    @Column(nullable = false)
    private Instant lastSeenAt;

    public UserPresence() {}

    public UserPresence(UUID userId) {
        this.userId = userId;
        this.isOnline = false;
        this.lastSeenAt = Instant.now();
    }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public boolean isOnline() { return isOnline; }
    public void setOnline(boolean online) { isOnline = online; }
    public Instant getLastSeenAt() { return lastSeenAt; }
    public void setLastSeenAt(Instant lastSeenAt) { this.lastSeenAt = lastSeenAt; }
}
