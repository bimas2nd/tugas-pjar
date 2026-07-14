package com.biams.pjar.file;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.security.MessageDigest;

@Service
@Slf4j
public class FileScanService {

    public boolean scan(java.io.File file) {
        log.info("Scanning file: {} ({} bytes)", file.getName(), file.length());

        long fileSize = file.length();

        if (fileSize == 0) {
            log.warn("File is empty — flagged as suspicious.");
            return false;
        }

        if (fileSize > 500_000_000) {
            log.warn("File exceeds 500MB limit.");
            return false;
        }

        try (InputStream is = java.nio.file.Files.newInputStream(file.toPath())) {
            byte[] header = new byte[Math.min((int) file.length(), 8192)];
            int read = is.read(header);
            if (read > 0) {
                String hexHeader = bytesToHex(header);
                log.debug("File header (hex): {}...", hexHeader.substring(0, Math.min(64, hexHeader.length())));
            }
        } catch (Exception e) {
            log.error("Scan error: {}", e.getMessage());
            return false;
        }

        log.info("File passed scan: {}", file.getName());
        return true;
    }

    private String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }
}
