package com.biams.pjar.file;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

@Service
@Slf4j
public class MimeValidationService {

    @Value("${app.upload.allowed-mime-types}")
    private String allowedMimeTypesStr;

    private Set<String> allowedMimeTypes;

    private static final Set<String> VIDEO_MIME_TYPES = Set.of(
            "video/mp4", "video/mpeg", "video/webm", "video/quicktime", "video/x-msvideo"
    );

    @PostConstruct
    protected void init() {
        allowedMimeTypes = new HashSet<>();
        if (allowedMimeTypesStr != null && !allowedMimeTypesStr.isBlank()) {
            Arrays.stream(allowedMimeTypesStr.split(","))
                    .map(String::trim)
                    .map(String::toLowerCase)
                    .forEach(allowedMimeTypes::add);
        }
        log.info("Allowed MIME types: {}", allowedMimeTypes);
    }

    public boolean isValid(MultipartFile file) {
        String mime = file.getContentType();
        if (mime == null) return false;
        return allowedMimeTypes.contains(mime.toLowerCase());
    }

    public void validateOrThrow(MultipartFile file) {
        if (!isValid(file)) {
            throw new IllegalArgumentException(
                    "File type '" + file.getContentType() + "' is not allowed.");
        }
    }

    public boolean isVideo(MultipartFile file) {
        String mime = file.getContentType();
        return mime != null && VIDEO_MIME_TYPES.contains(mime.toLowerCase());
    }

    public boolean isVideoMime(String mimeType) {
        return mimeType != null && VIDEO_MIME_TYPES.contains(mimeType.toLowerCase());
    }
}
