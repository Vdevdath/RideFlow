
package com.rideflow.bikerental.payment;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByGatewayOrderId(String gatewayOrderId);

    Optional<Payment> findByGatewayPaymentId(String gatewayPaymentId);

    List<Payment> findAllByOrderByCreatedAtDesc();
    Optional<Payment> findTopByBooking_IdOrderByCreatedAtDesc(
        Long bookingId);
}
