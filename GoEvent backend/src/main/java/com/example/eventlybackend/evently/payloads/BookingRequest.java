package com.example.eventlybackend.evently.payloads;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Payload to create a booking, or (status only) to update one.
 * Costs sent by the client are ignored: the server recalculates them.
 */
@Getter
@Setter
@NoArgsConstructor
public class BookingRequest {
    private String place;
    private int userId;
    private int venueId;
    private int eventId;
    private int guests;
    private List<Integer> foodIds = new ArrayList<>();
    private List<Integer> serviceIds = new ArrayList<>();
    private int eventCost;
    private int foodCost;
    private int serviceCost;
    private int totalCost;
    private LocalDate startDate;
    private LocalDate endDate;
    private String status;
}
