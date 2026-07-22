package com.mgt.model;

public record Review(
        Integer id,
        String user,
        String event,
        int rating,
        String comment,
        String date,
        String avatar
) {
}
