package com.biams.pjar.video;

import com.biams.pjar.file.File;
import com.biams.pjar.file.FileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class VideoStreamService {

    private final FileRepository fileRepository;

    private static final int CHUNK_SIZE = 1024 * 1024;

    public StreamInfo getStreamInfo(UUID fileId) {
        File file = fileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (!file.isVideo()) {
            throw new RuntimeException("File is not a video");
        }

        Path path = Path.of(file.getFilePath());
        if (!Files.exists(path)) {
            throw new RuntimeException("Video file not found on disk");
        }

        long fileSize;
        try {
            fileSize = Files.size(path);
        } catch (IOException e) {
            throw new RuntimeException("Could not read file size", e);
        }

        return new StreamInfo(path, file.getMimeType(), fileSize);
    }

    public void streamChunk(Path filePath, long start, long end, OutputStream outputStream) {
        long bufferSize = end - start + 1;

        try (InputStream is = Files.newInputStream(filePath)) {
            is.skip(start);

            byte[] buffer = new byte[Math.min(CHUNK_SIZE, (int) bufferSize)];
            long remaining = bufferSize;
            int read;

            while (remaining > 0 && (read = is.read(buffer, 0, (int) Math.min(buffer.length, remaining))) != -1) {
                outputStream.write(buffer, 0, read);
                remaining -= read;
            }

            outputStream.flush();
        } catch (IOException e) {
            log.error("Error streaming video chunk: {}", e.getMessage());
            throw new RuntimeException("Error streaming video", e);
        }
    }

    public record StreamInfo(Path filePath, String mimeType, long fileSize) {}
}
