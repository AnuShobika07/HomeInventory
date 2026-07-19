package com.homeinventory.backend.controller;

import com.homeinventory.backend.dto.DashboardStatsResponse;
import com.homeinventory.backend.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getStats(Authentication authentication) {
        String email = authentication.getName();
        DashboardStatsResponse stats = dashboardService.getStats(email);
        return ResponseEntity.ok(stats);
    }
}
