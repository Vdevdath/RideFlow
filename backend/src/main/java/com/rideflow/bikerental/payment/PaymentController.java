
package com.rideflow.bikerental.payment;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/create-order")
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentOrderResponse createOrder(
            @Valid @RequestBody PaymentOrderRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return paymentService.createOrder(request, userDetails);
    }

@PostMapping("/verify")
public PaymentVerificationResponse verifyPayment(
        @Valid @RequestBody PaymentVerificationRequest request,
        @AuthenticationPrincipal UserDetails userDetails) {

    return paymentService.verifyPayment(request, userDetails);
}
@PostMapping("/reconcile-booking/{bookingId}")
public PaymentVerificationResponse reconcileBooking(
        @PathVariable Long bookingId,
        @AuthenticationPrincipal UserDetails userDetails) {

    return paymentService.reconcileCapturedBooking(
            bookingId, userDetails);
}

}
