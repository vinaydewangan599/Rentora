package com.rentora.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import com.rentora.dto.request.CreateBookingRequest;
import com.rentora.dto.request.CreateRazorpayOrderRequest;
import com.rentora.dto.request.VerifyRazorpayPaymentRequest;
import com.rentora.dto.response.BookingResponse;
import com.rentora.dto.response.RazorpayOrderResponse;
import com.rentora.exception.BadRequestException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.model.Booking;
import com.rentora.model.Payment;
import com.rentora.model.User;
import com.rentora.repository.BookingRepository;
import com.rentora.repository.PaymentRepository;
import com.rentora.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

/**
 * Razorpay TEST MODE integration.
 *
 * RESTRUCTURED FLOW (booking is no longer created before payment):
 *   1. createOrder() - validates the booking request and computes its
 *      total via BookingService.computeTotalForRequest() (same
 *      validation/pricing logic as real booking creation, just without
 *      persisting anything). Creates a Razorpay Order for that amount.
 *      Stores the ENTIRE CreateBookingRequest as JSON on a Payment row
 *      (status PENDING, booking = null), keyed by the Razorpay order ID.
 *   2. Razorpay's widget opens for that order amount.
 *   3. verifyPayment() - recomputes the HMAC signature server-side. Only
 *      on a match does it deserialize the stored request JSON and call
 *      BookingService.createOnlineBookingAfterPayment(), which performs
 *      the SAME validation a second time (dates/overlap could have
 *      changed between steps 1 and 3) and finally persists the Booking.
 *      The Payment row is then linked to the new Booking and marked
 *      SUCCESS.
 *
 * If the widget is closed/cancelled, or verification fails, NO Booking
 * is ever created - only a PENDING/FAILED Payment row exists, invisible
 * to both renter's My Bookings and host's Manage Bookings (since those
 * only ever query Booking, never Payment).
 *
 * SETUP REQUIRED before this works - see RAZORPAY_SETUP.md.
 */
@Service
@Slf4j
public class RazorpayService {

    private final BookingService bookingService;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    @Value("${razorpay.key-id}")
    private String keyId;

    @Value("${razorpay.key-secret}")
    private String keySecret;

    public RazorpayService(
            BookingService bookingService,
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository,
            UserRepository userRepository,
            ObjectMapper objectMapper
    ) {
        this.bookingService = bookingService;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public RazorpayOrderResponse createOrder(CreateRazorpayOrderRequest request, Authentication authentication) {
        User renter = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        CreateBookingRequest bookingRequest = request.getBookingRequest();
        if (!"ONLINE".equals(bookingRequest.getPaymentMethod())) {
            throw new BadRequestException("Only ONLINE bookings go through Razorpay. Use the direct booking endpoint for Cash on Delivery.");
        }

        BigDecimal amount = bookingService.computeTotalForRequest(bookingRequest);
        int amountInPaise = amount.multiply(BigDecimal.valueOf(100)).intValue();

        try {
            RazorpayClient client = new RazorpayClient(keyId, keySecret);

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "booking_attempt_" + System.currentTimeMillis());

            Order order = client.orders.create(orderRequest);
            String razorpayOrderId = order.get("id");

            String pendingRequestJson;
            try {
                pendingRequestJson = objectMapper.writeValueAsString(bookingRequest);
            } catch (Exception e) {
                log.error("Failed to serialize booking request for order {}: {}", razorpayOrderId, e.getMessage());
                throw new BadRequestException("Could not initiate payment. Please try again.");
            }

            Payment payment = Payment.builder()
                    .booking(null)
                    .renterId(renter.getId())
                    .pendingBookingRequestJson(pendingRequestJson)
                    .razorpayOrderId(razorpayOrderId)
                    .amount(amount)
                    .currency("INR")
                    .status(Payment.PaymentStatus.PENDING)
                    .build();
            paymentRepository.save(payment);

            return RazorpayOrderResponse.builder()
                    .razorpayOrderId(razorpayOrderId)
                    .keyId(keyId)
                    .amount(amount)
                    .currency("INR")
                    .bookingId(null)
                    .build();

        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to create Razorpay order: {}", e.getMessage());
            throw new BadRequestException("Could not initiate payment. Please try again.");
        }
    }

    @Transactional
    public BookingResponse verifyPayment(VerifyRazorpayPaymentRequest request, Authentication authentication) {
        Payment payment = paymentRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found"));

        User renter = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!payment.getRenterId().equals(renter.getId())) {
            throw new BadRequestException("You do not have access to this payment.");
        }
        if (payment.getStatus() == Payment.PaymentStatus.SUCCESS) {
            throw new BadRequestException("This payment has already been processed.");
        }

        boolean isValid;
        try {
            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", request.getRazorpayOrderId());
            options.put("razorpay_payment_id", request.getRazorpayPaymentId());
            options.put("razorpay_signature", request.getRazorpaySignature());
            isValid = Utils.verifyPaymentSignature(options, keySecret);
        } catch (Exception e) {
            log.error("Razorpay signature verification error for order {}: {}", request.getRazorpayOrderId(), e.getMessage());
            isValid = false;
        }

        if (!isValid) {
            payment.setStatus(Payment.PaymentStatus.FAILED);
            paymentRepository.save(payment);
            throw new BadRequestException("Payment verification failed. If money was deducted, it will be refunded automatically.");
        }

        CreateBookingRequest bookingRequest;
        try {
            bookingRequest = objectMapper.readValue(payment.getPendingBookingRequestJson(), CreateBookingRequest.class);
        } catch (Exception e) {
            log.error("Failed to deserialize pending booking request for order {}: {}", request.getRazorpayOrderId(), e.getMessage());
            payment.setStatus(Payment.PaymentStatus.FAILED);
            paymentRepository.save(payment);
            throw new BadRequestException("Payment succeeded but booking creation failed. Please contact support with order ID " + request.getRazorpayOrderId() + ".");
        }

        BookingResponse bookingResponse = bookingService.createOnlineBookingAfterPayment(bookingRequest, authentication);

        Booking createdBooking = bookingRepository.findById(bookingResponse.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found immediately after creation"));

        payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
        payment.setStatus(Payment.PaymentStatus.SUCCESS);
        payment.setBooking(createdBooking);
        paymentRepository.save(payment);

        return bookingResponse;
    }
}