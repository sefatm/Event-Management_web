package com.mgt.model;

public record SmartRecord(
        Integer id,
        String module,
        String title,
        String category,
        String owner,
        String contact,
        String eventName,
        String startDate,
        String endDate,
        Double amount,
        Integer capacity,
        String status,
        String location,
        String details,
        String createdAt
) {
    public SmartRecord withId(Integer newId) {
        return new SmartRecord(newId, module, title, category, owner, contact, eventName,
                startDate, endDate, amount, capacity, status, location, details, createdAt);
    }
}
