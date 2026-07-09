package com.rentora.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HostDashboardResponse {

    // Stat cards
    private BigDecimal totalEarningsThisMonth;
    private int activeBookingsCount;   // CONFIRMED/ONGOING — currently "live" rentals
    private int totalListingsCount;    // active listings
    private int pendingRequestsCount;  // PENDING bookings needing host action

    // "Your Listings" panel — most recent listings, with REAL rating/booking data
    private List<ListingResponse> recentListings;

    // "Upcoming Bookings" panel — next few CONFIRMED bookings by check-in date
    private List<BookingResponse> upcomingBookings;
}