package com.example.eventlybackend.evently.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * A food item (priced per guest) or a service (flat price) offered at a venue.
 * {@code what} is either "food" or "service".
 */
@Entity
@Table(name = "foods")
@Getter
@Setter
@NoArgsConstructor
public class FoodorService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    private String serviceName;

    private int serviceCost;

    @Column(columnDefinition = "varchar(255) default 'food'")
    private String what;

    @JsonBackReference
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "venue_id", nullable = false)
    private Venue venue;

    public FoodorService(String name, int price, Venue venue) {
        this.serviceName = name;
        this.serviceCost = price;
        this.venue = venue;
    }
}
