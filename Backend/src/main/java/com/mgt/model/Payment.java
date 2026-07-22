package com.mgt.model;

public record Payment(
        Integer id,
        String user,
        String event,
        double amount,
        String method,
        String date,
        String status
) {
}
