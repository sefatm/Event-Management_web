package com.mgt.model;

public record AppEvent(
        Integer id,
        String name,
        String date,
        String location,
        String category,
        int capacity,
        double price,
        String status,
        Integer organizerId,
        String approvalStatus,
        String rejectionReason
) {
    public AppEvent withId(Integer newId) {
        return new AppEvent(newId, name, date, location, category, capacity, price, status,
                organizerId, approvalStatus, rejectionReason);
    }
}
