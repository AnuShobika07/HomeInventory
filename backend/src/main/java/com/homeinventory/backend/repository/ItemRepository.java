package com.homeinventory.backend.repository;

import com.homeinventory.backend.entity.Item;
import com.homeinventory.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ItemRepository extends JpaRepository<Item, Long> {

    List<Item> findByUser(User user);

    Optional<Item> findByIdAndUser(Long id, User user);

    List<Item> findByWarrantyExpiry(java.time.LocalDate date);
}