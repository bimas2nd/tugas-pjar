package com.biams.pjar.presence;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface UserPresenceRepository extends JpaRepository<UserPresence, UUID> {
    List<UserPresence> findByIsOnlineTrue();
}
