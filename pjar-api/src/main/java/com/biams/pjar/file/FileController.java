package com.biams.pjar.file;

import com.biams.pjar.security.JwtTokenProvider;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    private final FileService fileService;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping("/upload")
    public ResponseEntity<FileUploadResponse> uploadGeneral(
            @RequestParam("file") MultipartFile file,
            Authentication auth) {
        String email = auth.getName();
        FileUploadResponse response = fileService.upload(file, email, false);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/upload/video")
    public ResponseEntity<FileUploadResponse> uploadVideo(
            @RequestParam("file") MultipartFile file,
            Authentication auth) {
        String email = auth.getName();
        FileUploadResponse response = fileService.upload(file, email, true);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<FileListResponse>> listFiles(
            @RequestParam(required = false, defaultValue = "false") boolean videosOnly,
            Authentication auth) {
        String email = auth.getName();
        List<File> files = fileService.listFiles(email, videosOnly);
        List<FileListResponse> result = files.stream()
                .map(FileListResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<FileListResponse> getFile(@PathVariable UUID id) {
        File file = fileService.getFile(id);
        return ResponseEntity.ok(FileListResponse.fromEntity(file));
    }

    @GetMapping("/{id}/download")
    public void downloadFile(
            @PathVariable UUID id,
            @RequestParam(value = "token", required = false) String tokenParam,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            HttpServletResponse response) {
        String token = extractToken(authHeader, tokenParam);
        if (token == null || !jwtTokenProvider.validateToken(token)) {
            response.setStatus(HttpStatus.UNAUTHORIZED.value());
            return;
        }
        File file = fileService.getFile(id);
        response.setContentType(file.getMimeType());
        response.setHeader("Content-Disposition", "inline; filename=\"" + file.getOriginalName() + "\"");
        response.setHeader("Content-Length", String.valueOf(file.getFileSize()));
        try {
            fileService.serveFile(id, response.getOutputStream());
        } catch (Exception e) {
            response.setStatus(HttpStatus.INTERNAL_SERVER_ERROR.value());
        }
    }

    private String extractToken(String authHeader, String tokenParam) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        if (tokenParam != null && !tokenParam.isBlank()) {
            return tokenParam;
        }
        return null;
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteFile(
            @PathVariable UUID id, Authentication auth) {
        fileService.deleteFile(id, auth.getName());
        return ResponseEntity.ok(Map.of("success", true, "message", "File deleted."));
    }
}
