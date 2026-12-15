
package com.rideflow.bikerental.payment;

import java.util.List;

import java.time.LocalDateTime;
import com.razorpay.Utils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.rideflow.bikerental.bike.Bike;
import com.rideflow.bikerental.bike.BikeRepository;
import com.rideflow.bikerental.booking.Booking;
import com.rideflow.bikerental.booking.BookingRepository;
import com.rideflow.bikerental.user.User;
import com.rideflow.bikerental.user.UserRepository;

@Service
public class PaymentService {

    @Value("${razorpay.key-id:}")
    private String keyId;

    @Value("${razorpay.key-secret:}")
    private String keySecret;

    private final BookingRepository bookingRepository;
    private final BikeRepository bikeRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;

    public PaymentService(
            BookingRepository bookingRepository,
            BikeRepository bikeRepository,
            UserRepository userRepository,
            PaymentRepository paymentRepository) {
        this.bookingRepository = bookingRepository;
        this.bikeRepository = bikeRepository;
        this.userRepository = userRepository;
        this.paymentRepository = paymentRepository;
    }

    @Transactional
    public PaymentOrderResponse createOrder(
            PaymentOrderRequest request,
            UserDetails userDetails) {

        if (keyId == null || keyId.isBlank()
                || keySecret == null || keySecret.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Razorpay test credentials are not configured.");
        }

        LocalDate startDate = request.getStartDate();
        LocalDate endDate = request.getEndDate();

        if (startDate == null || endDate == null
                || startDate.isBefore(LocalDate.now())
                || endDate.isBefore(startDate)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Choose valid rental dates.");
        }

        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found."));

        Bike bike = bikeRepository.findById(request.getBikeId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Bike not found."));

        if (!bike.isAvailable()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This bike is not available.");
        }

        long days = ChronoUnit.DAYS.between(startDate, endDate) + 1;

        BigDecimal totalAmount = bike.getDailyRate()
                .multiply(BigDecimal.valueOf(days));

        long amountInPaise;
        try {
            amountInPaise = totalAmount
                    .multiply(BigDecimal.valueOf(100))
                    .longValueExact();
        } catch (ArithmeticException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid booking amount.");
        }

        // Save the booking as pending until payment is verified.
        Booking booking = new Booking(
                user, bike, startDate, endDate, totalAmount);

        booking.setStatus(Booking.BookingStatus.PENDING_PAYMENT);
        booking = bookingRepository.save(booking);

        try {
            RazorpayClient client = new RazorpayClient(keyId, keySecret);

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "rfb_" + booking.getId());

            JSONObject notes = new JSONObject();
            notes.put("booking_id", booking.getId().toString());
            orderRequest.put("notes", notes);

            Order razorpayOrder = client.orders.create(orderRequest);
            String gatewayOrderId =
                    razorpayOrder.get("id").toString();

            Payment payment = new Payment();
            payment.setBooking(booking);
            payment.setGatewayOrderId(gatewayOrderId);
            payment.setAmount(totalAmount);

            paymentRepository.save(payment);

            return new PaymentOrderResponse(
                    booking.getId(),
                    keyId,
                    gatewayOrderId,
                    amountInPaise,
                    "INR");

        } catch (RazorpayException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Could not create the Razorpay order. Check backend logs.",
                    ex);
        }
    }

@Transactional
public PaymentVerificationResponse verifyPayment(
        PaymentVerificationRequest request,
        UserDetails userDetails) {

    if (keySecret == null || keySecret.isBlank()) {
        throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Payment verification is not configured.");
    }

    Payment payment = paymentRepository
            .findByGatewayOrderId(request.getRazorpayOrderId())
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Payment order not found."));

    Booking booking = payment.getBooking();

    if (!booking.getId().equals(request.getBookingId())) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Booking reference mismatch.");
    }

    if (!booking.getUser().getEmail()
            .equals(userDetails.getUsername())) {
        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "This payment does not belong to your account.");
    }

    if (payment.getAmount().compareTo(booking.getTotalAmount()) != 0) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Payment amount mismatch.");
    }

    JSONObject signatureData = new JSONObject();
    signatureData.put(
            "razorpay_order_id", payment.getGatewayOrderId());
    signatureData.put(
            "razorpay_payment_id", request.getRazorpayPaymentId());
    signatureData.put(
            "razorpay_signature", request.getRazorpaySignature());

    try {
        boolean validSignature =
                Utils.verifyPaymentSignature(signatureData, keySecret);

        if (!validSignature) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Payment signature is invalid.");
        }

        if (payment.getStatus() == Payment.PaymentStatus.PAID) {
            if (request.getRazorpayPaymentId()
                    .equals(payment.getGatewayPaymentId())) {
                return new PaymentVerificationResponse(
                        booking.getId(),
                        "PAID",
                        "Payment was already verified.");
            }

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This order has already been paid.");
        }

        var existingPayment = paymentRepository
                .findByGatewayPaymentId(
                        request.getRazorpayPaymentId());

        if (existingPayment.isPresent()
                && !existingPayment.get().getId()
                        .equals(payment.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This payment is already linked to another order.");
        }

        RazorpayClient client =
                new RazorpayClient(keyId, keySecret);

        com.razorpay.Payment gatewayPayment =
                client.payments.fetch(request.getRazorpayPaymentId());

        long expectedPaise = payment.getAmount()
                .multiply(BigDecimal.valueOf(100))
                .longValueExact();


Object orderIdValue = gatewayPayment.get("order_id");
String actualOrderId = orderIdValue == null
        ? ""
        : orderIdValue.toString();

if (!payment.getGatewayOrderId().equals(actualOrderId)) {
    throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Gateway order does not match.");

}

Object amountValue = gatewayPayment.get("amount");
Object currencyValue = gatewayPayment.get("currency");

if (amountValue == null || currencyValue == null) {
    throw new ResponseStatusException(
            HttpStatus.BAD_GATEWAY,
            "Gateway payment details are incomplete.");
}

long actualAmountPaise;

try {
    actualAmountPaise = Long.parseLong(amountValue.toString());
} catch (NumberFormatException ex) {
    throw new ResponseStatusException(
            HttpStatus.BAD_GATEWAY,
            "Gateway returned an invalid payment amount.");
}

if (actualAmountPaise != expectedPaise
        || !"INR".equals(currencyValue.toString())) {
    throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Gateway amount or currency does not match.");
}

Object statusValue = gatewayPayment.get("status");
String gatewayStatus = statusValue == null
        ? ""
        : statusValue.toString();


        // Capture an authorized payment if it has not already
        // been captured automatically by the Razorpay account.
        if ("authorized".equals(gatewayStatus)) {
            JSONObject captureRequest = new JSONObject();
            captureRequest.put("amount", expectedPaise);
            captureRequest.put("currency", "INR");

            gatewayPayment = client.payments.capture(
                    request.getRazorpayPaymentId(), captureRequest);

           Object capturedStatusValue = gatewayPayment.get("status");

gatewayStatus = capturedStatusValue == null
        ? ""
        : capturedStatusValue.toString();
        }

        if (!"captured".equals(gatewayStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Payment has not been captured. Booking remains pending.");
        }

        payment.setGatewayPaymentId(
                request.getRazorpayPaymentId());

        Object method = gatewayPayment.get("method");
        if (method != null && !"null".equals(method.toString())) {
            payment.setMethod(method.toString());
        }

        payment.setStatus(Payment.PaymentStatus.PAID);
        payment.setPaidAt(LocalDateTime.now());

        booking.setStatus(Booking.BookingStatus.CONFIRMED);

        paymentRepository.save(payment);
        bookingRepository.save(booking);

        return new PaymentVerificationResponse(
                booking.getId(),
                "PAID",
                "Payment verified. Booking confirmed.");

    } catch (ResponseStatusException ex) {
        throw ex;
    } catch (RazorpayException ex) {
        throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Unable to verify payment with Razorpay.", ex);
    }
}

@Transactional
public PaymentVerificationResponse reconcileCapturedBooking(
        Long bookingId, UserDetails userDetails) {

    if (keyId == null || keyId.isBlank()
            || keySecret == null || keySecret.isBlank()) {
        throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Razorpay is not configured.");
    }

    Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Booking not found."));

    if (!booking.getUser().getEmail()
            .equals(userDetails.getUsername())) {
        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "This booking does not belong to your account.");
    }

    Payment payment = paymentRepository
            .findTopByBooking_IdOrderByCreatedAtDesc(bookingId)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "No payment order is linked to this booking."));

    // Safe to repeat if this payment was already verified.
    if (payment.getStatus() == Payment.PaymentStatus.PAID) {
        booking.setStatus(Booking.BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        return new PaymentVerificationResponse(
                booking.getId(),
                "PAID",
                "Payment was already verified. Booking confirmed.");
    }

    try {
        RazorpayClient client =
                new RazorpayClient(keyId, keySecret);

        List<com.razorpay.Payment> gatewayPayments =
                client.orders.fetchPayments(
                        payment.getGatewayOrderId());

        long expectedPaise = payment.getAmount()
                .multiply(BigDecimal.valueOf(100))
                .longValueExact();

        com.razorpay.Payment capturedPayment = null;

        for (com.razorpay.Payment candidate : gatewayPayments) {
            Object orderValue = candidate.get("order_id");
            String candidateOrderId = orderValue == null
                    ? "" : orderValue.toString();

            if (!payment.getGatewayOrderId()
                    .equals(candidateOrderId)) {
                continue;
            }

            Object statusValue = candidate.get("status");
            String candidateStatus = statusValue == null
                    ? "" : statusValue.toString();

            if (!"captured".equals(candidateStatus)) {
                continue;
            }

            Object amountValue = candidate.get("amount");
            Object currencyValue = candidate.get("currency");

            if (amountValue == null || currencyValue == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Gateway payment details are incomplete.");
            }

            long actualPaise;
            try {
                actualPaise =
                        Long.parseLong(amountValue.toString());
            } catch (NumberFormatException ex) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Invalid amount returned by Razorpay.");
            }

            if (actualPaise != expectedPaise
                    || !"INR".equals(currencyValue.toString())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Captured payment amount or currency mismatch.");
            }

            capturedPayment = candidate;
            break;
        }

        if (capturedPayment == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No captured payment found for this order. "
                    + "Booking remains pending.");
        }

        Object idValue = capturedPayment.get("id");
        String gatewayPaymentId = idValue == null
                ? "" : idValue.toString();

        if (gatewayPaymentId.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Razorpay did not return a payment ID.");
        }

        var existingPayment =
                paymentRepository.findByGatewayPaymentId(
                        gatewayPaymentId);

        if (existingPayment.isPresent()
                && !existingPayment.get().getId()
                        .equals(payment.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This gateway payment is linked to another record.");
        }

        Object methodValue = capturedPayment.get("method");

        payment.setGatewayPaymentId(gatewayPaymentId);
        payment.setStatus(Payment.PaymentStatus.PAID);
        payment.setPaidAt(LocalDateTime.now());

        if (methodValue != null) {
            payment.setMethod(methodValue.toString());
        }

        booking.setStatus(Booking.BookingStatus.CONFIRMED);

        paymentRepository.save(payment);
        bookingRepository.save(booking);

        return new PaymentVerificationResponse(
                booking.getId(),
                "PAID",
                "Captured payment reconciled. Booking confirmed.");

    } catch (ResponseStatusException ex) {
        throw ex;
    } catch (RazorpayException ex) {
        throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Could not retrieve payments from Razorpay.", ex);
    }
}


}
