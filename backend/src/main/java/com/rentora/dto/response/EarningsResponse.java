package com.rentora.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EarningsResponse {

    private BigDecimal totalEarnings;       // sum of totalAmount across COMPLETED bookings
    private BigDecimal completedEarnings;   // same as totalEarnings currently — see EarningsService note
    private int completedBookingsCount;
    private BigDecimal pendingEarnings;     // sum across CONFIRMED/ONGOING (not yet completed) bookings
    private int pendingBookingsCount;
    private int cancelledBookingsCount;

    // Chart series — { date label, amount } pairs, grouped by the
    // requested period. Will look sparse with few real bookings; that's
    // accurate, not a bug — see EarningsService for period grouping logic.
    private List<EarningsChartPoint> chartData;

    // Derived from real bookings — one line per booking, newest first.
    // There is no separate Payment-ledger UI for this; "transaction"
    // here means "a booking that contributed to or reduced earnings."
    private List<TransactionLine> transactions;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class EarningsChartPoint {
        private String label;
        private BigDecimal amount;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TransactionLine {
        private Long bookingId;
        private String listingTitle;
        private LocalDateTime date;
        private BigDecimal amount;
        private String status; // "Completed" | "Pending" | "Cancelled"
    }
}