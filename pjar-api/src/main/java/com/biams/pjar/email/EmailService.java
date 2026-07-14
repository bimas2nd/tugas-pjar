package com.biams.pjar.email;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Async
    public void sendOtpEmail(String to, String otpCode, String fullName) {
        String name = (fullName != null && !fullName.isBlank()) ? fullName : "there";
        String html = buildOtpHtml(otpCode, name);

        if (mailHost == null || mailHost.isBlank()) {
            log.info("=== MOCK EMAIL (no SMTP configured) ===");
            log.info("To: {}", to);
            log.info("OTP: {}", otpCode);
            log.info("=========================================");
            return;
        }

        log.info("OTP: {} for {}", otpCode, to);
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(to);
            helper.setSubject("Your Biams Verification Code");
            helper.setText(html, true);

            mailSender.send(message);
            log.info("OTP email sent to {}", to);
        } catch (MessagingException e) {
            log.error("Failed to send OTP email to {}: {}", to, e.getMessage());
            log.warn("OTP code for {} is: {}", to, otpCode);
        }
    }

    private String buildOtpHtml(String otpCode, String name) {
        return """
            <!DOCTYPE html>
            <html>
            <head><meta charset="UTF-8"></head>
            <body style="margin:0;padding:0;background-color:#001f33;font-family:Inter,sans-serif;">
                <div style="max-width:480px;margin:40px auto;background:rgba(255,255,255,0.04);border-radius:24px;padding:48px 32px;border:1px solid rgba(255,255,255,0.1);text-align:center;">
                    <h1 style="font-family:'Times New Roman',serif;font-size:32px;color:#fff;margin:0 0 8px;letter-spacing:-0.03em;">Biams<sup style="font-size:11px;">&reg;</sup></h1>
                    <p style="color:rgba(255,255,255,0.5);font-size:13px;margin:0 0 32px;">verification code</p>
                    <p style="color:#fff;font-size:15px;line-height:1.6;margin:0 0 24px;">Hey %s,<br>use the code below to continue your journey.</p>
                    <div style="background:rgba(255,255,255,0.06);border-radius:16px;padding:24px;margin:0 0 24px;border:1px solid rgba(255,255,255,0.08);">
                        <span style="font-family:monospace;font-size:40px;letter-spacing:12px;color:#fff;font-weight:600;">%s</span>
                    </div>
                    <p style="color:rgba(255,255,255,0.35);font-size:12px;margin:0;">This code expires in 5 minutes.</p>
                </div>
            </body>
            </html>
            """.formatted(name, otpCode);
    }
}
