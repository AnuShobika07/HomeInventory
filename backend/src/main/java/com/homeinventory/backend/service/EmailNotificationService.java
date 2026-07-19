package com.homeinventory.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);

    private final JavaMailSender mailSender;

    @Value("${app.mail.from:no-reply@homeinventory.com}")
    private String fromEmail;

    public EmailNotificationService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendWarrantyExpiryAlert(String toEmail, String userName, String itemName, String expiryDate) {
        log.info("Preparing warranty expiry email alert for item '{}' to user '{}' ({})", itemName, userName, toEmail);

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Warranty Expiration Alert: " + itemName);
            message.setText("Dear " + userName + ",\n\n" +
                    "This is a reminder that the warranty for your item \"" + itemName + "\" is expiring on " + expiryDate + " (in 7 days).\n\n" +
                    "Please take appropriate actions if needed.\n\n" +
                    "Best regards,\n" +
                    "Home Inventory Manager");

            mailSender.send(message);
            log.info("Successfully sent email alert to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send email alert to {}. Please check your SMTP configuration. Error: {}", toEmail, e.getMessage());
        }
    }
}
