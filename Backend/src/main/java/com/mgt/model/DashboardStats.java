package com.mgt.model;

public record DashboardStats(
        int totalUsers,
        int totalEvents,
        int bookings,
        double revenue
) {
}
