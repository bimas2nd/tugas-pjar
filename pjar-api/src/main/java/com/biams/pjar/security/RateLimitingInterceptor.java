package com.biams.pjar.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.time.Instant;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class RateLimitingInterceptor implements HandlerInterceptor {

    private final RateLimitRepository rateLimitRepository;
    private final ObjectMapper objectMapper;

    @Value("${app.rate-limit.max-attempts:5}")
    private int maxAttempts;

    @Value("${app.rate-limit.window-minutes:15}")
    private int windowMinutes;

    @Override
    public boolean preHandle(HttpServletRequest request,
                             HttpServletResponse response,
                             Object handler) throws Exception {

        String identifier = getClientIp(request);
        String endpoint = request.getRequestURI();

        if (isRateLimited(identifier, endpoint)) {
            log.warn("Rate limit exceeded for {} on {}", identifier, endpoint);

            response.setStatus(429);
            response.setContentType("application/json");
            response.getWriter().write(objectMapper.writeValueAsString(Map.of(
                    "success", false,
                    "message", "Too many attempts. Please try again in " + windowMinutes + " minutes."
            )));
            return false;
        }

        recordAttempt(identifier, endpoint);
        return true;
    }

    private boolean isRateLimited(String identifier, String endpoint) {
        Instant windowStart = Instant.now().minusSeconds(windowMinutes * 60L);
        long count = rateLimitRepository
                .countByIdentifierAndEndpointAndWindowStartAfter(
                        identifier, endpoint, windowStart);
        return count >= maxAttempts;
    }

    private void recordAttempt(String identifier, String endpoint) {
        RateLimit rl = RateLimit.builder()
                .identifier(identifier)
                .endpoint(endpoint)
                .attemptCount(1)
                .windowStart(Instant.now())
                .build();
        rateLimitRepository.save(rl);
    }

    private String getClientIp(HttpServletRequest request) {
        String xf = request.getHeader("X-Forwarded-For");
        if (xf != null && !xf.isBlank()) {
            return xf.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
