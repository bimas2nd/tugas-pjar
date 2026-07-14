package com.biams.pjar.video;

import com.biams.pjar.security.JwtTokenProvider;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;
import java.util.UUID;

@RestController
@RequestMapping("/api/video")
@RequiredArgsConstructor
@Slf4j
public class VideoStreamController {

    private final VideoStreamService videoStreamService;
    private final JwtTokenProvider jwtTokenProvider;

    @GetMapping("/stream/{fileId}")
    public void streamVideo(
            @PathVariable UUID fileId,
            @RequestHeader(value = "Range", required = false) String rangeHeader,
            @RequestParam(value = "token", required = false) String tokenParam,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            HttpServletResponse response) {

        String token = extractToken(authHeader, tokenParam);
        if (token == null || !jwtTokenProvider.validateToken(token)) {
            response.setStatus(HttpStatus.UNAUTHORIZED.value());
            return;
        }

        VideoStreamService.StreamInfo info;
        try {
            info = videoStreamService.getStreamInfo(fileId);
        } catch (Exception e) {
            response.setStatus(HttpStatus.NOT_FOUND.value());
            return;
        }

        Path filePath = info.filePath();
        String mimeType = info.mimeType();
        long fileSize = info.fileSize();

        if (rangeHeader == null) {
            handleNoRange(response, filePath, mimeType, fileSize);
        } else {
            handleRange(response, filePath, mimeType, fileSize, rangeHeader);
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

    private void handleNoRange(HttpServletResponse response, Path filePath, String mimeType, long fileSize) {
        response.setStatus(HttpStatus.OK.value());
        response.setContentType(mimeType);
        response.setHeader("Content-Length", String.valueOf(fileSize));
        response.setHeader("Accept-Ranges", "bytes");

        try {
            videoStreamService.streamChunk(filePath, 0, fileSize - 1, response.getOutputStream());
        } catch (Exception e) {
            log.error("Stream error: {}", e.getMessage());
            response.setStatus(HttpStatus.INTERNAL_SERVER_ERROR.value());
        }
    }

    private void handleRange(HttpServletResponse response, Path filePath, String mimeType, long fileSize, String rangeHeader) {
        try {
            String[] ranges = rangeHeader.replace("bytes=", "").split("-");
            long start = Long.parseLong(ranges[0]);
            long end = ranges.length > 1 && !ranges[1].isBlank()
                    ? Long.parseLong(ranges[1])
                    : fileSize - 1;

            if (start > end || start >= fileSize) {
                response.setStatus(HttpStatus.REQUESTED_RANGE_NOT_SATISFIABLE.value());
                response.setHeader("Content-Range", "bytes */" + fileSize);
                return;
            }

            end = Math.min(end, fileSize - 1);
            long contentLength = end - start + 1;

            response.setStatus(HttpStatus.PARTIAL_CONTENT.value());
            response.setContentType(mimeType);
            response.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + fileSize);
            response.setHeader("Content-Length", String.valueOf(contentLength));
            response.setHeader("Accept-Ranges", "bytes");
            response.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
            response.setHeader("Pragma", "no-cache");
            response.setHeader("Expires", "0");

            videoStreamService.streamChunk(filePath, start, end, response.getOutputStream());
        } catch (Exception e) {
            log.error("Range stream error: {}", e.getMessage());
            response.setStatus(HttpStatus.INTERNAL_SERVER_ERROR.value());
        }
    }
}
