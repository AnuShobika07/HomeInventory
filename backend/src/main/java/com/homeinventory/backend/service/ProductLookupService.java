package com.homeinventory.backend.service;

import com.homeinventory.backend.dto.BarcodeLookupResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class ProductLookupService {

    private static final Logger log = LoggerFactory.getLogger(ProductLookupService.class);
    private final RestTemplate restTemplate = new RestTemplate();

    public BarcodeLookupResponse lookupBarcode(String barcode) {
        try {
            String url = "https://api.upcitemdb.com/prod/trial/lookup?upc=" + barcode;
            Map<?, ?> response = restTemplate.getForObject(url, Map.class);

            if (response != null && "OK".equalsIgnoreCase((String) response.get("code"))) {
                List<?> itemsList = (List<?>) response.get("items");
                if (itemsList != null && !itemsList.isEmpty()) {
                    Map<?, ?> firstItem = (Map<?, ?>) itemsList.get(0);
                    
                    String name = (String) firstItem.get("title");
                    String brand = (String) firstItem.get("brand");
                    String model = (String) firstItem.get("model");
                    String description = (String) firstItem.get("description");
                    
                    String imageUrl = null;
                    List<?> images = (List<?>) firstItem.get("images");
                    if (images != null && !images.isEmpty()) {
                        imageUrl = (String) images.get(0);
                    }

                    log.info("Successfully looked up barcode {}: {} (brand={})", barcode, name, brand);
                    return new BarcodeLookupResponse(name, brand, model, description, imageUrl);
                }
            }
        } catch (Exception e) {
            log.error("Error looking up barcode: {}", e.getMessage());
        }

        // Return empty or fallback response if not found or API failed
        throw new RuntimeException("Product not found or barcode API unavailable");
    }
}
