package com.rideflow.bikerental.admin;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.transaction.annotation.Transactional;
import com.rideflow.bikerental.payment.Payment;
import com.rideflow.bikerental.payment.PaymentRepository;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rideflow.bikerental.booking.Booking;
import com.rideflow.bikerental.booking.BookingRepository;
import com.rideflow.bikerental.user.User;
import com.rideflow.bikerental.user.UserRepository;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5174")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;

   public AdminController(
        UserRepository userRepository,
        BookingRepository bookingRepository,
        PaymentRepository paymentRepository) {

    this.userRepository = userRepository;
    this.bookingRepository = bookingRepository;
    this.paymentRepository = paymentRepository;
}

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/analytics")
    public Map<String, Object> getAnalytics() {
        Map<String, Object> analytics = new HashMap<>();

        long totalUsers = userRepository.count();
        long totalBookings = bookingRepository.count();
        long activeBookings = bookingRepository.findAll().stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.CONFIRMED)
                .count();

        analytics.put("totalUsers", totalUsers);
        analytics.put("totalBookings", totalBookings);
        analytics.put("activeBookings", activeBookings);

        return analytics;
    }

@GetMapping("/payments")
@Transactional(readOnly = true)
public List<AdminPaymentResponse> getAllPayments() {

    return paymentRepository.findAllByOrderByCreatedAtDesc()
            .stream()
            .map(payment -> {
                var booking = payment.getBooking();

                return new AdminPaymentResponse(
                        payment.getId(),
                        booking.getId(),
                        booking.getUser().getName(),
                        booking.getUser().getEmail(),
                        booking.getBike().getName(),
                        booking.getStartDate(),
                        booking.getEndDate(),
                        payment.getAmount(),
                        payment.getCurrency(),
                        payment.getMethod(),
                        payment.getStatus().name(),
                        booking.getStatus().name(),
                        payment.getProvider(),
                        payment.getGatewayOrderId(),
                        payment.getGatewayPaymentId(),
                        payment.getCreatedAt(),
                        payment.getPaidAt()
                );
            })
            .toList();
}

}
