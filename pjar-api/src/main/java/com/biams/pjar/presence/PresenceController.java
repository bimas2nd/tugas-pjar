package com.biams.pjar.presence;

import com.biams.pjar.user.User;
import com.biams.pjar.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class PresenceController {

    private final UserPresenceRepository presenceRepository;
    private final UserRepository userRepository;

    @GetMapping("/online")
    public ResponseEntity<?> getOnlineUsers(Authentication auth) {
        List<UserPresence> online = presenceRepository.findByIsOnlineTrue();
        List<Map<String, Object>> result = online.stream().map(p -> {
            Map<String, Object> m = new HashMap<>();
            Optional<User> u = userRepository.findById(p.getUserId());
            u.ifPresent(user -> {
                m.put("id", user.getId());
                m.put("email", user.getEmail());
                m.put("fullName", user.getFullName());
            });
            m.put("lastSeenAt", p.getLastSeenAt());
            return m;
        }).toList();
        return ResponseEntity.ok(Map.of("success", true, "onlineUsers", result));
    }
}
