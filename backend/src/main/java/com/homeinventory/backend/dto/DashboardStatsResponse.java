package com.homeinventory.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {
    private long totalItems;
    private long totalCategories;
    private double totalValueInr;
    private double totalValueUsd;
}
