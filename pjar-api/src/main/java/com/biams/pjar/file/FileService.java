package com.biams.pjar.file;

import com.biams.pjar.notification.NotificationService;
import com.biams.pjar.user.User;
import com.biams.pjar.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class FileService {

    private final FileRepository fileRepository;
    private final UserRepository userRepository;
    private final MimeValidationService mimeValidationService;
    private final FileScanService fileScanService;
    private final RemoteTransferService remoteTransferService;
    private final NotificationService notificationService;

    @Value("${app.upload.dir}")
    private String uploadDir;

    @Transactional
    public FileUploadResponse upload(MultipartFile multipartFile, String userEmail, boolean forceVideo) {
        mimeValidationService.validateOrThrow(multipartFile);

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String originalName = multipartFile.getOriginalFilename();
        if (originalName == null || originalName.isBlank()) {
            originalName = "unnamed";
        }

        String storedName = UUID.randomUUID() + "_" + originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
        boolean isVideo = forceVideo || mimeValidationService.isVideo(multipartFile);

        // Save to disk
        Path userDir = Path.of(uploadDir, user.getId().toString());
        try {
            Files.createDirectories(userDir);
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory", e);
        }

        Path targetPath = userDir.resolve(storedName);
        try {
            Files.copy(multipartFile.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new RuntimeException("Failed to save file", e);
        }

        // Scan file
        boolean scanPassed = fileScanService.scan(targetPath.toFile());

        // Transfer to remote storage
        String storageType = remoteTransferService.transfer(targetPath.toFile(), storedName);

        // Save metadata
        File fileEntity = File.builder()
                .user(user)
                .originalName(originalName)
                .storedName(storedName)
                .mimeType(multipartFile.getContentType())
                .fileSize(multipartFile.getSize())
                .filePath(targetPath.toString())
                .storageType(storageType)
                .isVerified(scanPassed)
                .isVideo(isVideo)
                .build();

        fileEntity = fileRepository.save(fileEntity);

        // Send WebSocket notification
        notificationService.sendUploadNotification(
                user.getEmail(), fileEntity);

        log.info("File uploaded: {} ({} bytes, {})", originalName, multipartFile.getSize(), storageType);

        return FileUploadResponse.builder()
                .success(true)
                .message("File uploaded successfully.")
                .fileId(fileEntity.getId())
                .originalName(originalName)
                .mimeType(multipartFile.getContentType())
                .fileSize(multipartFile.getSize())
                .isVideo(isVideo)
                .storageType(storageType)
                .isVerified(scanPassed)
                .uploadedAt(fileEntity.getUploadedAt())
                .build();
    }

    @Transactional(readOnly = true)
    public List<File> listFiles(String userEmail, boolean videosOnly) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (videosOnly) {
            return fileRepository.findByUserIdAndIsVideoTrueOrderByUploadedAtDesc(user.getId());
        }
        return fileRepository.findByUserIdOrderByUploadedAtDesc(user.getId());
    }

    @Transactional(readOnly = true)
    public File getFile(UUID fileId) {
        return fileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));
    }

    public void serveFile(UUID fileId, OutputStream outputStream) {
        File file = getFile(fileId);
        Path path = Path.of(file.getFilePath());
        if (!Files.exists(path)) {
            throw new RuntimeException("File not found on disk");
        }
        try (InputStream is = Files.newInputStream(path)) {
            byte[] buffer = new byte[8192];
            int read;
            while ((read = is.read(buffer)) != -1) {
                outputStream.write(buffer, 0, read);
            }
            outputStream.flush();
        } catch (IOException e) {
            throw new RuntimeException("Error serving file", e);
        }
    }

    @Transactional
    public void deleteFile(UUID fileId, String userEmail) {
        File file = fileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!file.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied.");
        }

        try {
            Files.deleteIfExists(Path.of(file.getFilePath()));
        } catch (IOException e) {
            log.warn("Could not delete file from disk: {}", e.getMessage());
        }

        fileRepository.delete(file);
    }
}
