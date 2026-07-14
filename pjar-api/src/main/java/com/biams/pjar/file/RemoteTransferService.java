package com.biams.pjar.file;

import com.jcraft.jsch.*;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.net.ftp.FTP;
import org.apache.commons.net.ftp.FTPClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.FileInputStream;
import java.io.InputStream;

@Service
@Slf4j
public class RemoteTransferService {

    @Value("${app.remote-storage.protocol:none}")
    private String protocol;

    @Value("${app.remote-storage.host:}")
    private String host;

    @Value("${app.remote-storage.port:22}")
    private int port;

    @Value("${app.remote-storage.username:}")
    private String username;

    @Value("${app.remote-storage.password:}")
    private String password;

    @Value("${app.remote-storage.remote-dir:/uploads}")
    private String remoteDir;

    public boolean isConfigured() {
        return !"none".equalsIgnoreCase(protocol) && !host.isBlank();
    }

    public String transfer(java.io.File file, String remoteFileName) {
        if (!isConfigured()) {
            log.info("Remote storage not configured. File stored locally.");
            return "LOCAL";
        }

        try {
            if ("ftp".equalsIgnoreCase(protocol)) {
                return transferViaFtp(file, remoteFileName);
            } else if ("sftp".equalsIgnoreCase(protocol)) {
                return transferViaSftp(file, remoteFileName);
            } else {
                log.warn("Unknown protocol: {}. Storing locally.", protocol);
                return "LOCAL";
            }
        } catch (Exception e) {
            log.error("Remote transfer failed: {}. Storing locally.", e.getMessage());
            return "LOCAL";
        }
    }

    private String transferViaFtp(java.io.File file, String remoteFileName) throws Exception {
        FTPClient ftp = new FTPClient();
        try {
            ftp.connect(host, port);
            if (!ftp.login(username, password)) {
                throw new RuntimeException("FTP login failed");
            }
            ftp.enterLocalPassiveMode();
            ftp.setFileType(FTP.BINARY_FILE_TYPE);

            try (InputStream is = new FileInputStream(file)) {
                boolean done = ftp.storeFile(remoteDir + "/" + remoteFileName, is);
                if (!done) throw new RuntimeException("FTP store failed: " + ftp.getReplyString());
            }

            ftp.logout();
            log.info("FTP transfer complete: {} -> {}", file.getName(), remoteFileName);
            return "REMOTE";
        } finally {
            if (ftp.isConnected()) ftp.disconnect();
        }
    }

    private String transferViaSftp(java.io.File file, String remoteFileName) throws Exception {
        JSch jsch = new JSch();
        Session session = jsch.getSession(username, host, port);
        session.setPassword(password);
        session.setConfig("StrictHostKeyChecking", "no");
        session.connect(10000);

        ChannelSftp sftp = (ChannelSftp) session.openChannel("sftp");
        sftp.connect(5000);

        try {
            sftp.cd(remoteDir);
        } catch (SftpException e) {
            sftp.mkdir(remoteDir);
            sftp.cd(remoteDir);
        }

        try (InputStream is = new FileInputStream(file)) {
            sftp.put(is, remoteFileName);
        }

        sftp.disconnect();
        session.disconnect();
        log.info("SFTP transfer complete: {} -> {}", file.getName(), remoteFileName);
        return "REMOTE";
    }
}
