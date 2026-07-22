package com.mgt.model;

public record SystemSettings(
        String siteName,
        String supportEmail,
        String supportPhone,
        boolean bookingEnabled,
        boolean paymentEnabled,
        boolean reviewEnabled,
        boolean autoConfirmBookings,
        String currency,
        double platformFeePercent,
        int cancellationWindowHours
) {
}
