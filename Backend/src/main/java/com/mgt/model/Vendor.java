package com.mgt.model;

public record Vendor(
        Integer id,
        String name,
        String service,
        String contact,
        double rating,
        String status,
        String city,
        int events
) {
    public Vendor withId(Integer newId) {
        return new Vendor(newId, name, service, contact, rating, status, city, events);
    }
}
