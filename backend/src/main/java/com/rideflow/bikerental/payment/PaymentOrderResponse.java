
package com.rideflow.bikerental.payment;

public class PaymentOrderResponse {

    private final Long bookingId;
    private final String keyId;
    private final String orderId;
    private final long amount;
    private final String currency;

    public PaymentOrderResponse(
            Long bookingId,
            String keyId,
            String orderId,
            long amount,
            String currency) {
        this.bookingId = bookingId;
        this.keyId = keyId;
        this.orderId = orderId;
        this.amount = amount;
        this.currency = currency;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public String getKeyId() {
        return keyId;
    }

    public String getOrderId() {
        return orderId;
    }

    public long getAmount() {
        return amount;
    }

    public String getCurrency() {
        return currency;
    }
}
