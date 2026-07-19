package com.homeinventory.backend.service;

import com.homeinventory.backend.dto.DashboardStatsResponse;
import com.homeinventory.backend.entity.Item;
import com.homeinventory.backend.entity.User;
import com.homeinventory.backend.repository.CategoryRepository;
import com.homeinventory.backend.repository.ItemRepository;
import com.homeinventory.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private static final Logger log = LoggerFactory.getLogger(DashboardService.class);

    private final ItemRepository itemRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    public DashboardService(ItemRepository itemRepository,
                            CategoryRepository categoryRepository,
                            UserRepository userRepository) {
        this.itemRepository = itemRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    public DashboardStatsResponse getStats(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Item> items = itemRepository.findByUser(user);

        long totalItems = items.size();
        long totalCategories = categoryRepository.count();

        double totalValueInr = 0.0;
        for (Item item : items) {
            if (item.getPurchasePrice() != null) {
                totalValueInr += item.getPurchasePrice();
            }
        }

        double exchangeRate = getUsdExchangeRate();
        double totalValueUsd = totalValueInr * exchangeRate;

        return new DashboardStatsResponse(
                totalItems,
                totalCategories,
                totalValueInr,
                totalValueUsd
        );
    }

    private double getUsdExchangeRate() {
        try {
            String url = "https://open.er-api.com/v6/latest/INR";
            Map<?, ?> response = restTemplate.getForObject(url, Map.class);
            if (response != null && response.containsKey("rates")) {
                Map<?, ?> rates = (Map<?, ?>) response.get("rates");
                if (rates != null && rates.containsKey("USD")) {
                    Object usdRate = rates.get("USD");
                    if (usdRate instanceof Number) {
                        return ((Number) usdRate).doubleValue();
                    }
                }
            }
        } catch (Exception e) {
            log.error("Failed to fetch live exchange rate from API, using fallback. Error: {}", e.getMessage());
        }
        // Fallback exchange rate (approx 1 INR = 0.012 USD)
        return 0.012;
    }
}
