package com.example.eventlybackend.evently.config;

import com.example.eventlybackend.evently.model.Event;
import com.example.eventlybackend.evently.model.FoodorService;
import com.example.eventlybackend.evently.model.User;
import com.example.eventlybackend.evently.model.Venue;
import com.example.eventlybackend.evently.repository.UserRepo;
import com.example.eventlybackend.evently.repository.VenueRepo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Creates the admin account on first start and, on an empty database,
 * a few demo accounts and venues so the site is usable right away.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepo userRepo;
    private final VenueRepo venueRepo;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.username}")
    private String adminUsername;
    @Value("${app.admin.password}")
    private String adminPassword;
    @Value("${app.admin.email}")
    private String adminEmail;
    @Value("${app.seed-demo-data:true}")
    private boolean seedDemoData;

    public DataSeeder(UserRepo userRepo, VenueRepo venueRepo, PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.venueRepo = venueRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!userRepo.existsByNameIgnoreCase(adminUsername)) {
            createUser(adminUsername, adminEmail, adminPassword, "admin");
            log.info("Created admin account '{}'", adminUsername);
        }
        if (seedDemoData && venueRepo.count() == 0) {
            seedDemo();
            log.info("Seeded demo accounts and venues");
        }
    }

    private void seedDemo() {
        User organizer = userRepo.findByNameIgnoreCase("organizer")
                .orElseGet(() -> createUser("organizer", "organizer@goevent.app", "organizer123", "organizer"));
        if (!userRepo.existsByNameIgnoreCase("user")) {
            createUser("user", "user@goevent.app", "user123", "user");
        }

        Venue royal = venue(organizer, "Royal Garden Convention Hall", "Dhaka", "+880 1711-000001");
        event(royal, "Wedding Reception", 150000);
        event(royal, "Birthday Party", 40000);
        event(royal, "Corporate Seminar", 80000);
        item(royal, "Kacchi Biryani", 650, "food");
        item(royal, "Chicken Roast", 250, "food");
        item(royal, "Dessert Platter", 180, "food");
        item(royal, "Stage Decoration", 25000, "service");
        item(royal, "Photography & Video", 18000, "service");
        item(royal, "Sound System", 10000, "service");
        venueRepo.save(royal);

        Venue lake = venue(organizer, "Lakeview Banquet", "Dhaka", "+880 1711-000002");
        event(lake, "Engagement Ceremony", 60000);
        event(lake, "Anniversary Dinner", 35000);
        item(lake, "Set Menu (Bengali)", 550, "food");
        item(lake, "Mocktail Bar", 150, "food");
        item(lake, "Floral Decoration", 20000, "service");
        item(lake, "Live Music Band", 30000, "service");
        venueRepo.save(lake);

        Venue seaside = venue(organizer, "Seaside Pavilion", "Chattogram", "+880 1811-000003");
        event(seaside, "Beach Wedding", 180000);
        event(seaside, "Concert Night", 120000);
        item(seaside, "Seafood Buffet", 900, "food");
        item(seaside, "BBQ Station", 450, "food");
        item(seaside, "Lighting & Effects", 35000, "service");
        item(seaside, "Security Team", 12000, "service");
        venueRepo.save(seaside);

        Venue valley = venue(organizer, "Green Valley Resort", "Sylhet", "+880 1911-000004");
        event(valley, "Destination Wedding", 200000);
        event(valley, "Corporate Retreat", 95000);
        item(valley, "Tea Garden Breakfast", 300, "food");
        item(valley, "Traditional Lunch", 500, "food");
        item(valley, "Guest Transport", 25000, "service");
        item(valley, "Event Host / MC", 8000, "service");
        venueRepo.save(valley);
    }

    private User createUser(String name, String email, String password, String role) {
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);
        return userRepo.save(user);
    }

    private static Venue venue(User owner, String name, String place, String contact) {
        Venue venue = new Venue(name, place, contact);
        venue.setUser(owner);
        return venue;
    }

    private static void event(Venue venue, String name, int cost) {
        venue.getEvents().add(new Event(name, cost, venue));
    }

    private static void item(Venue venue, String name, int cost, String what) {
        FoodorService f = new FoodorService(name, cost, venue);
        f.setWhat(what);
        venue.getFoods().add(f);
    }
}
