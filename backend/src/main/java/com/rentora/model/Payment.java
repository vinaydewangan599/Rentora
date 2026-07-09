package com.rentora.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * One row per payment attempt. IMPORTANT CHANGE: booking is now NULLABLE.
 * A Payment row for an ONLINE attempt is created the moment the Razorpay
 * order is requested — BEFORE any Booking exists, since the whole point
 * of this restructuring is that a Booking is only ever created AFTER
 * payment is verified. pendingBookingRequestJson holds the serialized
 * CreateBookingRequest the renter submitted, so verifyPayment() can
 * build the real Booking from server-held data rather than trusting
 * whatever the client resends at verification time (which could have
 * been tampered with between the two calls). Once verification succeeds
 * and the Booking is created, `booking` is set and
 * pendingBookingRequestJson is no longer read.
 */
@Entity
@Table(name = "payments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id")
    private Booking booking;

    @Column(name = "pending_booking_request_json", columnDefinition = "TEXT")
    private String pendingBookingRequestJson;

    @Column(name = "renter_id", nullable = false)
    private Long renterId;

    @Column(name = "razorpay_order_id", nullable = false, length = 100)
    private String razorpayOrderId;

    @Column(name = "razorpay_payment_id", length = 100)
    private String razorpayPaymentId;

    @Column(name = "amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Column(name = "currency", nullable = false, length = 10)
    @Builder.Default
    private String currency = "INR";

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20, columnDefinition = "VARCHAR(20)")
    private PaymentStatus status;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public enum PaymentStatus {
        PENDING,
        SUCCESS,
        FAILED
    }
}