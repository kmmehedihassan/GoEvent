package com.example.eventlybackend.evently.payloads;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class FoodorServiceDto {
    private int id;
    private String serviceName;
    private int serviceCost;
    /** "food" (priced per guest) or "service" (flat price). */
    private String what;
}
