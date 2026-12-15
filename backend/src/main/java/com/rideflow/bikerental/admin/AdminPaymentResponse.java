
package com.rideflow.bikerental.admin;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class AdminPaymentResponse {

    private final Long paymentId;
    private final Long bookingId;
    private final String customerName;
    private final String customerEmail;
    private final String bikeName;
    private final LocalDate startDate;
    private final LocalDate endDate;
    private final BigDecimal amount;
    private final String currency;
    private final String method;
    private final String paymentStatus;
    private final String bookingStatus;
    private final String provider;
    private final String gatewayOrderId;
    private final String gatewayPaymentId;
    private final LocalDateTime createdAt;
    private final LocalDateTime paidAt;

    public AdminPaymentResponse(
            Long paymentId,
            Long bookingId,
            String customerName,
            String customerEmail,
            String bikeName,
            LocalDate startDate,
            LocalDate endDate,
            BigDecimal amount,
            String currency,
            String method,
            String paymentStatus,
            String bookingStatus,
            String provider,
            String gatewayOrderId,
            String gatewayPaymentId,
            LocalDateTime createdAt,
            LocalDateTime paidAt) {

        this.paymentId = paymentId;
        this.bookingId = bookingId;
        this.customerName = customerName;
        this.customerEmail = customerEmail;
        this.bikeName = bikeName;
        this.startDate = startDate;
        this.endDate = endDate;
        this.amount = amount;
        this.currency = currency;
        this.method = method;
        this.paymentStatus = paymentStatus;
        this.bookingStatus = bookingStatus;
        this.provider = provider;
        this.gatewayOrderId = gatewayOrderId;
        this.gatewayPaymentId = gatewayPaymentId;
        this.createdAt = createdAt;
        this.paidAt = paidAt;
    }

    public Long getPaymentId() { return paymentId; }
    public Long getBookingId() { return bookingId; }
    public String getCustomerName() { return customerName; }
    public String getCustomerEmail() { return customerEmail; }
    public String getBikeName() { return bikeName; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public BigDecimal getAmount() { return amount; }
    public String getCurrency() { return currency; }
    public String getMethod() { return method; }
    public String getPaymentStatus() { return paymentStatus; }
    public String getBookingStatus() { return bookingStatus; }
    public String getProvider() { return provider; }
    public String getGatewayOrderId() { return gatewayOrderId; }
    public String getGatewayPaymentId() { return gatewayPaymentId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getPaidAt() { return paidAt; }
}
