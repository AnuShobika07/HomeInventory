package com.homeinventory.backend.controller;

import com.homeinventory.backend.dto.ItemRequest;
import com.homeinventory.backend.dto.ItemResponse;
import com.homeinventory.backend.service.ItemService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import com.homeinventory.backend.dto.BarcodeLookupResponse;
import com.homeinventory.backend.service.ProductLookupService;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final ItemService itemService;
    private final ProductLookupService productLookupService;

    public ItemController(ItemService itemService, ProductLookupService productLookupService) {
        this.itemService = itemService;
        this.productLookupService = productLookupService;
    }

    // Add Item
    @PostMapping
    public ResponseEntity<ItemResponse> addItem(
            @RequestBody ItemRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        ItemResponse response = itemService.addItem(request, email);

        return ResponseEntity.ok(response);
    }

    // Get My Items
    @GetMapping
    public ResponseEntity<List<ItemResponse>> getMyItems(
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(itemService.getMyItems(email));
    }

    // Get Item By Id
    @GetMapping("/{id}")
    public ResponseEntity<ItemResponse> getItemById(
            @PathVariable Long id,
            Authentication authentication) {

        String email = authentication.getName();
        ItemResponse response = itemService.getItemById(id, email);
        return ResponseEntity.ok(response);
    }

    // Update Item
    @PutMapping("/{id}")
    public ResponseEntity<ItemResponse> updateItem(
            @PathVariable Long id,
            @RequestBody ItemRequest request,
            Authentication authentication) {

        String email = authentication.getName();
        ItemResponse response = itemService.updateItem(id, request, email);
        return ResponseEntity.ok(response);
    }

    // Delete Item
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteItem(
            @PathVariable Long id,
            Authentication authentication) {

        String email = authentication.getName();
        itemService.deleteItem(id, email);
        return ResponseEntity.ok("Item deleted successfully.");
    }

    // Barcode Lookup
    @GetMapping("/lookup")
    public ResponseEntity<BarcodeLookupResponse> lookupBarcode(@RequestParam String barcode) {
        BarcodeLookupResponse response = productLookupService.lookupBarcode(barcode);
        return ResponseEntity.ok(response);
    }
}