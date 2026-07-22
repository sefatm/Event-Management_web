package com.mgt.model;

public record Booking(
        Integer id,
        String userName,
        String eventName,
        String date,
        int seats,
        double total,
        String status
) {
    public Booking withId(Integer newId) {
        return new Booking(newId, userName, eventName, date, seats, total, status);
    }

    public Booking withStatus(String newStatus) {
        return new Booking(id, userName, eventName, date, seats, total, newStatus);
    }
}
