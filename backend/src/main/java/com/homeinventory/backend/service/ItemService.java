package com.homeinventory.backend.service;

import com.homeinventory.backend.dto.ItemRequest;
import com.homeinventory.backend.dto.ItemResponse;
import com.homeinventory.backend.entity.Category;
import com.homeinventory.backend.entity.Item;
import com.homeinventory.backend.entity.User;
import com.homeinventory.backend.repository.CategoryRepository;
import com.homeinventory.backend.repository.ItemRepository;
import com.homeinventory.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ItemService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    public ItemService(ItemRepository itemRepository,
                       UserRepository userRepository,
                       CategoryRepository categoryRepository) {

        this.itemRepository = itemRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
    }

    public ItemResponse addItem(ItemRequest request, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        Item item = new Item();

        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setBrand(request.getBrand());
        item.setModel(request.getModel());
        item.setSerialNumber(request.getSerialNumber());
        item.setPurchasePrice(request.getPurchasePrice());
        item.setPurchaseDate(request.getPurchaseDate());
        item.setWarrantyExpiry(request.getWarrantyExpiry());
        item.setLocation(request.getLocation());
        item.setCondition(request.getCondition());
        item.setImageUrl(request.getImageUrl());

        item.setUser(user);
        item.setCategory(category);

        Item saved = itemRepository.save(item);

        return convert(saved);
    }

    public List<ItemResponse> getMyItems(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Item> items = itemRepository.findByUser(user);

        List<ItemResponse> response = new ArrayList<>();

        for (Item item : items) {
            response.add(convert(item));
        }

        return response;
    }

    private ItemResponse convert(Item item) {

        ItemResponse response = new ItemResponse();

        response.setId(item.getId());
        response.setName(item.getName());
        response.setDescription(item.getDescription());
        response.setBrand(item.getBrand());
        response.setModel(item.getModel());
        response.setPurchasePrice(item.getPurchasePrice());
        response.setPurchaseDate(item.getPurchaseDate());
        response.setLocation(item.getLocation());
        response.setCondition(item.getCondition());
        response.setCategoryName(item.getCategory() != null ? item.getCategory().getName() : null);
        
        response.setSerialNumber(item.getSerialNumber());
        response.setWarrantyExpiry(item.getWarrantyExpiry());
        response.setImageUrl(item.getImageUrl());
        response.setCategoryId(item.getCategory() != null ? item.getCategory().getId() : null);

        return response;
    }

    public ItemResponse getItemById(Long id, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Item item = itemRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Item not found or access denied"));
        return convert(item);
    }

    public ItemResponse updateItem(Long id, ItemRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Item item = itemRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Item not found or access denied"));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setBrand(request.getBrand());
        item.setModel(request.getModel());
        item.setSerialNumber(request.getSerialNumber());
        item.setPurchasePrice(request.getPurchasePrice());
        item.setPurchaseDate(request.getPurchaseDate());
        item.setWarrantyExpiry(request.getWarrantyExpiry());
        item.setLocation(request.getLocation());
        item.setCondition(request.getCondition());
        item.setImageUrl(request.getImageUrl());
        item.setCategory(category);

        Item saved = itemRepository.save(item);
        return convert(saved);
    }

    public void deleteItem(Long id, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Item item = itemRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Item not found or access denied"));
        itemRepository.delete(item);
    }
}  