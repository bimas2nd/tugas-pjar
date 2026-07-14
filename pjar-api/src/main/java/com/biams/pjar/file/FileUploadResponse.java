package com.biams.pjar.file;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FileUploadResponse {
    private boolean success;
    private String message;
    private UUID fileId;
    private String originalName;
    private String mimeType;
    private long fileSize;
    private boolean isVideo;
    private String storageType;
    private boolean isVerified;
    private Instant uploadedAt;
}
