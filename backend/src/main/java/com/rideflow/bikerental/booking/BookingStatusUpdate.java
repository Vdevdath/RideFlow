package com.rideflow.bikerental.booking;

import jakarta.validation.constraints.NotNull;

public class BookingStatusUpdate {
    @NotNull
    private Booking.BookingStatus status;

    public Booking.BookingStatus getStatus() {
        return status;
    }

    public void setStatus(Booking.BookingStatus status) {
        this.status = status;
    }
}
