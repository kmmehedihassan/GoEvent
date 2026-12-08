package com.example.eventlybackend.evently.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

/**
 * A booking of a venue + event for a date range. {@code status} is
 * "pending", "completed" or "cancelled".
 */
@Entity
@Table(name = "bookings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String place;

    @JsonIgnoreProperties({"events", "foods", "bookings", "user", "hibernateLazyInitializer"})
    @ManyToOne
    @JoinColumn(name = "venue_id", referencedColumnName = "id")
    private Venue venue;

    @JsonIgnoreProperties({"venue", "hibernateLazyInitializer"})
    @ManyToOne
    @JoinColumn(name = "event_id", referencedColumnName = "id")
    private Event event;

    private Integer guests;

    @JsonIgnoreProperties({"venue", "hibernateLazyInitializer"})
    @ManyToMany
    @JoinTable(name = "booking_foods",
            joinColumns = {@JoinColumn(name = "booking_id")},
            inverseJoinColumns = {@JoinColumn(name = "food_id")})
    private Set<FoodorService> food = new HashSet<>();

    private int eventCost;
    private int foodCost;
    private int serviceCost;
    private int totalCost;

    private LocalDate startDate;
    private LocalDate endDate;

    private LocalDate createdAt;

    @Column(columnDefinition = "VARCHAR(255) DEFAULT 'pending'")
    private String status;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user;

    /** Name of the customer who made the booking (handy for organizers). */
    @JsonProperty("customerName")
    public String getCustomerName() {
        return user != null ? user.getName() : null;
    }

    @JsonProperty("userId")
    public Integer getUserId() {
        return user != null ? user.getId() : null;
    }
}
