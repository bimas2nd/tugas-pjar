package com.biams.pjar.file;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface FileRepository extends JpaRepository<File, UUID> {
    List<File> findByUserIdOrderByUploadedAtDesc(UUID userId);
    List<File> findByUserIdAndIsVideoTrueOrderByUploadedAtDesc(UUID userId);
}
