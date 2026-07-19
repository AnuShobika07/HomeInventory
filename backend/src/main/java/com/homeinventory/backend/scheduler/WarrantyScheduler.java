package com.homeinventory.backend.scheduler;

import com.homeinventory.backend.entity.Item;
import com.homeinventory.backend.entity.User;
import com.homeinventory.backend.repository.ItemRepository;
import com.homeinventory.backend.service.EmailNotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class WarrantyScheduler {

    private static final Logger log = LoggerFactory.getLogger(WarrantyScheduler.class);

    private final ItemRepository itemRepository;
    private final EmailNotificationService emailNotificationService;

    public WarrantyScheduler(ItemRepository itemRepository,
                             EmailNotificationService emailNotificationService) {
        this.itemRepository = itemRepository;
        this.emailNotificationService = emailNotificationService;
    }

    // Run every day at 9:00 AM
    @Scheduled(cron = "0 0 9 * * ?")
    public void checkWarrantyExpirations() {
        log.info("Starting daily check for warranty expirations...");

        LocalDate targetDate = LocalDate.now().plusDays(7);
        List<Item> expiringItems = itemRepository.findByWarrantyExpiry(targetDate);

        log.info("Found {} items expiring on {}", expiringItems.size(), targetDate);

        for (Item item : expiringItems) {
            User user = item.getUser();
            if (user != null && user.getEmail() != null) {
                emailNotificationService.sendWarrantyExpiryAlert(
                        user.getEmail(),
                        user.getName(),
                        item.getName(),
                        item.getWarrantyExpiry().toString()
                );
            } else {
                log.warn("Item ID {} is expiring but has no user associated with it.", item.getId());
            }
        }

        log.info("Warranty expiration check completed.");
    }
}
