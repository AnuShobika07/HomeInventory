package com.homeinventory.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BarcodeLookupResponse {
    private String name;
    private String brand;
    private String model;
    private String description;
    private String imageUrl;
}
