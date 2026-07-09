package com.rentora.service;

import com.rentora.model.Booking;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.math.BigDecimal;
import java.time.LocalDate;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender  mailSender;
    private final TemplateEngine  templateEngine;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.base-url}")
    private String baseUrl;

    // ── Password Reset ────────────────────────────────────────────────────────

    @Async
    public void sendPasswordResetEmail(String toEmail, String fullName, String token) {
        try {
            Context ctx = new Context();
            ctx.setVariable("name",     fullName);
            ctx.setVariable("resetUrl", baseUrl + "/reset-password?token=" + token);
            ctx.setVariable("expiryMinutes", 30);

            String html = templateEngine.process("password-reset-email", ctx);
            sendHtmlEmail(toEmail, "Reset your Rentora password", html);

            log.info("Password reset email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send password reset email to {}: {}", toEmail, e.getMessage());
        }
    }

    // ── Email Change: OTP sent to the NEW address ─────────────────────────────
    // Profile Settings → change email flow. The OTP proves the user actually
    // controls the new inbox before we repoint the account to it.

    @Async
    public void sendEmailChangeOtp(String toEmail, String fullName, String otpCode, int expiryMinutes) {
        try {
            Context ctx = new Context();
            ctx.setVariable("name",          fullName);
            ctx.setVariable("otpCode",       otpCode);
            ctx.setVariable("expiryMinutes", expiryMinutes);

            String html = templateEngine.process("email-change-otp", ctx);
            sendHtmlEmail(toEmail, "Verify your new Rentora email", html);

            log.info("Email-change OTP sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send email-change OTP to {}: {}", toEmail, e.getMessage());
        }
    }

    // ── Email Change: security notice sent to the OLD address ─────────────────
    // Fired AFTER the change has already been applied. Purely informational —
    // if the user didn't make this change, they find out immediately and can
    // reach support, since the old inbox can no longer be used to reset the
    // password. This never blocks or reverses the change itself.

    @Async
    public void sendEmailChangedNotice(String toEmail, String fullName, String newEmail) {
        try {
            Context ctx = new Context();
            ctx.setVariable("name",     fullName);
            ctx.setVariable("newEmail", newEmail);

            String html = templateEngine.process("email-changed-notice", ctx);
            sendHtmlEmail(toEmail, "Your Rentora account email was changed", html);

            log.info("Email-changed security notice sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send email-changed notice to {}: {}", toEmail, e.getMessage());
        }
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  BOOKING NOTIFICATIONS
    // ═══════════════════════════════════════════════════════════════════════

    /**
     * Plain, fully-resolved snapshot of everything a booking email needs.
     *
     * WHY THIS EXISTS: these send methods are @Async, meaning they run on
     * a different thread than the one handling the HTTP request. If we
     * instead passed the Booking JPA entity itself, any lazy-loaded field
     * accessed here (listing.getImages(), listing.getHost(), etc.) would
     * try to use the SAME Hibernate Session that the original request
     * thread is still actively using — Session is not thread-safe, and
     * two threads touching it concurrently corrupts its internal state
     * (this is exactly what caused "Illegal pop() with non-matching
     * JdbcValuesSourceProcessingState" and crashed the whole booking
     * request, not just the email). Building this record on the calling
     * thread BEFORE the async call means every field below is already a
     * plain String/BigDecimal/LocalDate — nothing left for the async
     * thread to lazy-load, so it never touches Hibernate at all.
     */
    public record BookingEmailData(
            Long bookingId,
            String listingTitle,
            String listingImageUrl,
            String status,
            LocalDate checkInDate,
            LocalDate checkOutDate,
            String pickupTime,
            String dropoffTime,
            String pickupLocation,
            String deliveryMethod,
            String deliveryAddress,
            BigDecimal totalAmount,
            String paymentMethod,
            String renterFullName,
            String renterPhone,
            String renterEmail,
            String hostFullName,
            String hostEmail
    ) {}

    /**
     * Sent to the renter immediately after a booking is created — whether
     * it's COD or ONLINE, and regardless of whether it landed as PENDING
     * (vehicle/bike, needs host confirmation) or CONFIRMED (instant).
     * The template itself branches its copy on {@code status}.
     */
    @Async
    public void sendBookingPlacedEmailToRenter(BookingEmailData data) {
        try {
            Context ctx = buildBookingContext(data);
            String html = templateEngine.process("booking-confirmation-renter", ctx);
            sendHtmlEmail(
                    data.renterEmail(),
                    "Booking Confirmed — " + data.listingTitle(),
                    html
            );
            log.info("Booking confirmation email sent to renter {} for booking {}",
                    data.renterEmail(), data.bookingId());
        } catch (Exception e) {
            log.error("Failed to send booking confirmation to renter for booking {}: {}",
                    data.bookingId(), e.getMessage());
        }
    }

    /**
     * Sent to the host immediately after a booking is created on one of
     * their listings — includes renter contact details and, for
     * PENDING bookings, a reminder to review the license before
     * confirming.
     */
    @Async
    public void sendNewBookingAlertToHost(BookingEmailData data) {
        try {
            Context ctx = buildBookingContext(data);
            String html = templateEngine.process("new-booking-host", ctx);
            sendHtmlEmail(
                    data.hostEmail(),
                    "New Booking Received — " + data.listingTitle(),
                    html
            );
            log.info("New booking alert sent to host {} for booking {}", data.hostEmail(), data.bookingId());
        } catch (Exception e) {
            log.error("Failed to send new booking alert to host for booking {}: {}",
                    data.bookingId(), e.getMessage());
        }
    }

    /**
     * Sent to BOTH the renter and the host whenever a booking is
     * cancelled — by either party. The same template renders slightly
     * different copy per recipient (via {@code recipientRole}) and per
     * who actually cancelled it (via {@code cancelledByRole}), so a
     * renter who cancels their own booking sees different wording than
     * a host whose renter just cancelled on them, etc.
     *
     * @param cancelledByRole "renter" or "host" — whoever performed the cancellation
     */
    @Async
    public void sendBookingCancelledEmail(BookingEmailData data, String cancelledByRole) {
        try {
            // ── To the renter ──
            Context renterCtx = buildBookingContext(data);
            renterCtx.setVariable("cancelledByRole", cancelledByRole);
            renterCtx.setVariable("recipientRole", "renter");
            renterCtx.setVariable("recipientName", data.renterFullName());
            renterCtx.setVariable("dashboardUrl", baseUrl + "/browse");
            String renterHtml = templateEngine.process("booking-cancelled", renterCtx);
            sendHtmlEmail(
                    data.renterEmail(),
                    "Booking Cancelled — " + data.listingTitle(),
                    renterHtml
            );

            // ── To the host ──
            Context hostCtx = buildBookingContext(data);
            hostCtx.setVariable("cancelledByRole", cancelledByRole);
            hostCtx.setVariable("recipientRole", "host");
            hostCtx.setVariable("recipientName", data.hostFullName());
            hostCtx.setVariable("dashboardUrl", baseUrl + "/host/listings");
            String hostHtml = templateEngine.process("booking-cancelled", hostCtx);
            sendHtmlEmail(
                    data.hostEmail(),
                    "Booking Cancelled — " + data.listingTitle(),
                    hostHtml
            );

            log.info("Booking cancellation emails sent to renter and host for booking {}", data.bookingId());
        } catch (Exception e) {
            log.error("Failed to send booking cancellation emails for booking {}: {}",
                    data.bookingId(), e.getMessage());
        }
    }

    /**
     * Shared context builder — every field common to all three booking
     * email templates. Recipient-specific fields (recipientRole,
     * recipientName, dashboardUrl) are added on top of this by callers
     * that need them (see sendBookingCancelledEmail above).
     */
    private Context buildBookingContext(BookingEmailData data) {
        Context ctx = new Context();
        ctx.setVariable("bookingId", data.bookingId());
        ctx.setVariable("listingTitle", data.listingTitle());
        ctx.setVariable("listingImageUrl", data.listingImageUrl());
        ctx.setVariable("status", data.status());
        ctx.setVariable("checkInDate", data.checkInDate());
        ctx.setVariable("checkOutDate", data.checkOutDate());
        ctx.setVariable("pickupTime", data.pickupTime());
        ctx.setVariable("dropoffTime", data.dropoffTime());
        ctx.setVariable("pickupLocation", data.pickupLocation());
        ctx.setVariable("deliveryMethod", data.deliveryMethod());
        ctx.setVariable("deliveryAddress", data.deliveryAddress());
        ctx.setVariable("totalAmount", data.totalAmount());
        ctx.setVariable("paymentMethod", data.paymentMethod());
        ctx.setVariable("renterFullName", data.renterFullName());
        ctx.setVariable("renterPhone", data.renterPhone());
        ctx.setVariable("renterEmail", data.renterEmail());
        ctx.setVariable("hostFullName", data.hostFullName());
        ctx.setVariable("dashboardUrl", baseUrl + "/my-bookings");
        ctx.setVariable("hostDashboardUrl", baseUrl + "/host/bookings");
        return ctx;
    }

    // ── Generic helper ────────────────────────────────────────────────────────

    private void sendHtmlEmail(String to, String subject, String htmlBody)
            throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromEmail);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlBody, true);
        mailSender.send(message);
    }
}