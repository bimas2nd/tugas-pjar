package com.biams.pjar.file;

import com.fasterxml.jackson.annotation.JsonProperty;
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
public class FileListResponse {
    private UUID id;
    private String originalName;
    private String mimeType;
    private long fileSize;
    @JsonProperty("isVideo")
    private boolean isVideo;
    private String storageType;
    @JsonProperty("isVerified")
    private boolean isVerified;
    private Instant uploadedAt;

    public static FileListResponse fromEntity(File file) {
        return FileListResponse.builder()
                .id(file.getId())
                .originalName(file.getOriginalName())
                .mimeType(file.getMimeType())
                .fileSize(file.getFileSize())
                .isVideo(file.isVideo())
                .storageType(file.getStorageType())
                .isVerified(file.isVerified())
                .uploadedAt(file.getUploadedAt())
                .build();
    }
}
