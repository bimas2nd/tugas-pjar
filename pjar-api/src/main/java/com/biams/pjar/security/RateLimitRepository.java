package com.biams.pjar.security;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.UUID;

public interface RateLimitRepository extends JpaRepository<RateLimit, UUID> {
    long countByIdentifierAndEndpointAndWindowStartAfter(
            String identifier, String endpoint, Instant after);
}
