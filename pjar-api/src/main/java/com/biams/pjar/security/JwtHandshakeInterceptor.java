package com.biams.pjar.security;

import com.biams.pjar.user.User;
import com.biams.pjar.user.UserRepository;
import com.biams.pjar.presence.UserPresence;
import com.biams.pjar.presence.UserPresenceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class JwtHandshakeInterceptor implements ChannelInterceptor {

    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;
    private final UserPresenceRepository presenceRepository;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) return message;

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            String token = accessor.getFirstNativeHeader("Authorization");
            if (token != null && token.startsWith("Bearer ")) {
                token = token.substring(7);
                if (jwtTokenProvider.validateToken(token)) {
                    String email = jwtTokenProvider.getEmailFromToken(token);
                    Optional<User> userOpt = userRepository.findByEmail(email);
                    if (userOpt.isPresent()) {
                        User user = userOpt.get();
                        UsernamePasswordAuthenticationToken auth =
                            new UsernamePasswordAuthenticationToken(
                                user.getEmail(), null, java.util.Collections.emptyList());
                        accessor.setUser(auth);

                        UserPresence presence = presenceRepository.findById(user.getId())
                            .orElse(new UserPresence(user.getId()));
                        presence.setOnline(true);
                        presence.setLastSeenAt(Instant.now());
                        presenceRepository.save(presence);
                    }
                }
            }
        }

        return message;
    }

    @EventListener
    public void onDisconnect(SessionDisconnectEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        java.security.Principal principal = accessor.getUser();
        if (principal != null) {
            Optional<User> userOpt = userRepository.findByEmail(principal.getName());
            userOpt.ifPresent(user -> {
                UserPresence presence = presenceRepository.findById(user.getId())
                    .orElse(new UserPresence(user.getId()));
                presence.setOnline(false);
                presence.setLastSeenAt(Instant.now());
                presenceRepository.save(presence);
            });
        }
    }
}
