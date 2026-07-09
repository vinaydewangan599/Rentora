package com.rentora.service;

import com.rentora.dto.response.EarningsResponse;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.model.Booking;
import com.rentora.model.User;
import com.rentora.repository.BookingRepository;
import com.rentora.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EarningsService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public EarningsResponse getEarnings(String period, Authentication authentication) {
        User host = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Booking> hostBookings = bookingRepository.findByListingHostIdOrderByCreatedAtDesc(host.getId());

        BigDecimal completedEarnings = BigDecimal.ZERO;
        int completedCount = 0;
        BigDecimal pendingEarnings = BigDecimal.ZERO;
        int pendingCount = 0;
        int cancelledCount = 0;

        for (Booking b : hostBookings) {
            if (b.getStatus() == Booking.BookingStatus.CANCELLED) {
                cancelledCount++;
            } else if (b.getStatus() == Booking.BookingStatus.CONFIRMED) {
                if (isCompleted(b)) {
                    completedEarnings = completedEarnings.add(b.getTotalAmount());
                    completedCount++;
                } else {
                    pendingEarnings = pendingEarnings.add(b.getTotalAmount());
                    pendingCount++;
                }
            }
        }

        List<EarningsResponse.EarningsChartPoint> chartData = buildChartData(hostBookings, period);
        List<EarningsResponse.TransactionLine> transactions = buildTransactions(hostBookings);

        return EarningsResponse.builder()
                .totalEarnings(completedEarnings)
                .completedEarnings(completedEarnings)
                .completedBookingsCount(completedCount)
                .pendingEarnings(pendingEarnings)
                .pendingBookingsCount(pendingCount)
                .cancelledBookingsCount(cancelledCount)
                .chartData(chartData)
                .transactions(transactions)
                .build();
    }

    private boolean isCompleted(Booking booking) {
        if (booking.getStatus() != Booking.BookingStatus.CONFIRMED) return false;
        return !LocalDate.now().isBefore(booking.getCheckOutDate());
    }

    private List<EarningsResponse.EarningsChartPoint> buildChartData(List<Booking> bookings, String period) {
        DateTimeFormatter dayFormatter = DateTimeFormatter.ofPattern("d MMM");
        DateTimeFormatter monthFormatter = DateTimeFormatter.ofPattern("MMM");

        boolean groupByMonth = "sixmo".equals(period);
        DateTimeFormatter formatter = groupByMonth ? monthFormatter : dayFormatter;

        Map<String, BigDecimal> grouped = new LinkedHashMap<>();
        bookings.stream()
                .filter(this::isCompleted)
                .sorted(Comparator.comparing(Booking::getCreatedAt))
                .forEach(b -> {
                    String key = b.getCreatedAt().toLocalDate().format(formatter);
                    grouped.merge(key, b.getTotalAmount(), BigDecimal::add);
                });

        return grouped.entrySet().stream()
                .map(e -> EarningsResponse.EarningsChartPoint.builder()
                        .label(e.getKey())
                        .amount(e.getValue())
                        .build())
                .toList();
    }

    private List<EarningsResponse.TransactionLine> buildTransactions(List<Booking> bookings) {
        return bookings.stream()
                .map(b -> EarningsResponse.TransactionLine.builder()
                        .bookingId(b.getId())
                        .listingTitle(b.getListing().getTitle())
                        .date(b.getCreatedAt())
                        .amount(b.getTotalAmount())
                        .status(deriveTransactionStatus(b))
                        .build())
                .toList();
    }

    private String deriveTransactionStatus(Booking b) {
        if (b.getStatus() == Booking.BookingStatus.CANCELLED) return "Cancelled";
        if (b.getStatus() == Booking.BookingStatus.PENDING) return "Awaiting Confirmation";
        return isCompleted(b) ? "Completed" : "Pending";
    }
}