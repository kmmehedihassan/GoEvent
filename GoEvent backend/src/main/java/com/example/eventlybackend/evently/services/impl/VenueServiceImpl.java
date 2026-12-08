package com.example.eventlybackend.evently.services.impl;

import com.example.eventlybackend.evently.exception.BadRequestException;
import com.example.eventlybackend.evently.exception.ResourceNotFoundException;
import com.example.eventlybackend.evently.model.*;
import com.example.eventlybackend.evently.payloads.*;
import com.example.eventlybackend.evently.repository.*;
import com.example.eventlybackend.evently.services.VenueService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class VenueServiceImpl implements VenueService {

    private static final Set<String> STATUSES = Set.of("pending", "completed", "cancelled");

    @Autowired
    private VenueRepo venueRepo;
    @Autowired
    private UserRepo userRepo;
    @Autowired
    private EventRepo eventRepo;
    @Autowired
    private FoodorServiceRepo foodorServiceRepo;
    @Autowired
    private BookingRepo bookingRepo;

    // ------------------------------------------------------------------ venues

    @Override
    public VenueDto createVenue(VenueRequest request) {
        validateVenueRequest(request);
        User user = this.userRepo.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getUserId()));

        Venue venue = new Venue();
        applyVenueFields(venue, request.getVenueDto());
        venue.setUser(user);

        for (EventDto dto : request.getEventDtoList()) {
            Event event = new Event(dto.getEventName().trim(), Math.max(0, dto.getEventCost()), venue);
            venue.getEvents().add(event);
        }
        for (FoodorServiceDto dto : request.getFoodorServicesList()) {
            FoodorService food = new FoodorService(dto.getServiceName().trim(), Math.max(0, dto.getServiceCost()), venue);
            food.setWhat(normalizeType(dto.getWhat()));
            venue.getFoods().add(food);
        }
        return toDto(this.venueRepo.save(venue));
    }

    @Override
    public VenueDto updateVenue(VenueRequest request, long vid) {
        validateVenueRequest(request);
        Venue venue = findVenue(vid);
        applyVenueFields(venue, request.getVenueDto());

        // ---- events: update existing, add new, remove the ones that were deleted
        Map<Integer, Event> existingEvents = venue.getEvents().stream()
                .collect(Collectors.toMap(Event::getId, e -> e));
        Set<Integer> keptEvents = new HashSet<>();
        for (EventDto dto : request.getEventDtoList()) {
            Event event = dto.getId() > 0 ? existingEvents.get(dto.getId()) : null;
            if (event == null) {
                event = new Event();
                event.setVenue(venue);
                venue.getEvents().add(event);
            } else {
                keptEvents.add(event.getId());
            }
            event.setEventName(dto.getEventName().trim());
            event.setEventCost(Math.max(0, dto.getEventCost()));
        }
        venue.getEvents().removeIf(e -> e.getId() > 0 && !keptEvents.contains(e.getId())
                && !this.bookingRepo.existsByEvent_Id(e.getId()));

        // ---- foods & services
        Map<Integer, FoodorService> existingFoods = venue.getFoods().stream()
                .collect(Collectors.toMap(FoodorService::getId, f -> f));
        Set<Integer> keptFoods = new HashSet<>();
        for (FoodorServiceDto dto : request.getFoodorServicesList()) {
            FoodorService food = dto.getId() > 0 ? existingFoods.get(dto.getId()) : null;
            if (food == null) {
                food = new FoodorService();
                food.setVenue(venue);
                venue.getFoods().add(food);
            } else {
                keptFoods.add(food.getId());
            }
            food.setServiceName(dto.getServiceName().trim());
            food.setServiceCost(Math.max(0, dto.getServiceCost()));
            food.setWhat(normalizeType(dto.getWhat()));
        }
        venue.getFoods().removeIf(f -> f.getId() > 0 && !keptFoods.contains(f.getId())
                && !this.bookingRepo.existsByFood_Id(f.getId()));

        return toDto(this.venueRepo.save(venue));
    }

    @Override
    @Transactional(readOnly = true)
    public VenueDto getVenueById(long vid) {
        return toDto(findVenue(vid));
    }

    @Override
    @Transactional(readOnly = true)
    public List<VenueDto> getAllVenues() {
        return this.venueRepo.findAllByOrderByIdAsc().stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<VenueDto> getVenuesByPlace(String place) {
        return this.venueRepo.findByPlaceIgnoreCaseOrderByVenueNameAsc(place).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<VenueDto> getVenuesByUsername(String username) {
        return this.userRepo.findByNameIgnoreCase(username)
                .map(user -> this.venueRepo.findByUser(user).stream().map(this::toDto).collect(Collectors.toList()))
                .orElse(Collections.emptyList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> getAllPlaces() {
        return this.venueRepo.findDistinctPlaces();
    }

    @Override
    public void deleteVenue(long vid) {
        Venue venue = findVenue(vid);
        this.bookingRepo.deleteAll(this.bookingRepo.findByVenue(venue));
        this.bookingRepo.flush();
        this.venueRepo.delete(venue);
    }

    // ---------------------------------------------------------------- bookings

    @Override
    @Transactional(readOnly = true)
    public boolean isVenueAvailable(BookingRequest request) {
        if (request.getStartDate() == null || request.getEndDate() == null) {
            throw new BadRequestException("Please select a start and an end date");
        }
        return this.bookingRepo.countOverlapping((long) request.getVenueId(),
                request.getStartDate(), request.getEndDate()) == 0;
    }

    @Override
    public Booking createBooking(BookingRequest request) {
        User user = this.userRepo.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getUserId()));
        Venue venue = findVenue(request.getVenueId());
        Event event = this.eventRepo.findById(request.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", request.getEventId()));
        if (event.getVenue() == null || !Objects.equals(event.getVenue().getId(), venue.getId())) {
            throw new BadRequestException("The selected event is not offered by this venue");
        }
        if (request.getGuests() <= 0) {
            throw new BadRequestException("Number of guests must be at least 1");
        }
        LocalDate start = request.getStartDate();
        LocalDate end = request.getEndDate();
        if (start == null || end == null) {
            throw new BadRequestException("Please select a start and an end date");
        }
        if (end.isBefore(start)) {
            throw new BadRequestException("End date must be on or after the start date");
        }
        if (start.isBefore(LocalDate.now())) {
            throw new BadRequestException("You cannot book a date in the past");
        }

        Set<FoodorService> items = new HashSet<>();
        int foodCost = 0;
        int serviceCost = 0;
        List<Integer> ids = new ArrayList<>(request.getFoodIds());
        ids.addAll(request.getServiceIds());
        for (Integer id : ids) {
            FoodorService item = this.foodorServiceRepo.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Food/Service", "id", id));
            if (!Objects.equals(item.getVenue().getId(), venue.getId()) || !items.add(item)) {
                continue;
            }
            if ("service".equals(item.getWhat())) {
                serviceCost += item.getServiceCost();
            } else {
                foodCost += item.getServiceCost();
            }
        }
        foodCost *= request.getGuests();

        Booking booking = new Booking();
        booking.setPlace(venue.getPlace());
        booking.setGuests(request.getGuests());
        booking.setEventCost(event.getEventCost());
        booking.setFoodCost(foodCost);
        booking.setServiceCost(serviceCost);
        booking.setTotalCost(event.getEventCost() + foodCost + serviceCost);
        booking.setStartDate(start);
        booking.setEndDate(end);
        booking.setCreatedAt(LocalDate.now());
        booking.setUser(user);
        booking.setVenue(venue);
        booking.setEvent(event);
        booking.setStatus("pending");
        booking.setFood(items);
        return this.bookingRepo.save(booking);
    }

    @Override
    public Booking updateBookingStatus(String status, long bookingId) {
        Booking booking = getBookingById(bookingId);
        if (status == null || !STATUSES.contains(status)) {
            throw new BadRequestException("Unknown booking status: " + status);
        }
        booking.setStatus(status);
        return this.bookingRepo.save(booking);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Booking> getBookingsByUser(int uid) {
        User user = this.userRepo.findById(uid)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", uid));
        return this.bookingRepo.findByUserOrderByStartDateDesc(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Booking> getBookingsByUserName(String username) {
        return this.userRepo.findByNameIgnoreCase(username)
                .map(this.bookingRepo::findByUserOrderByStartDateDesc)
                .orElse(Collections.emptyList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<Booking> getBookingsByVenueId(long vid) {
        return this.bookingRepo.findByVenueOrderByStartDateDesc(findVenue(vid));
    }

    @Override
    @Transactional(readOnly = true)
    public Booking getBookingById(long bid) {
        return this.bookingRepo.findById(bid)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", bid));
    }

    @Override
    public void deleteBookingById(long bid) {
        this.bookingRepo.delete(getBookingById(bid));
    }

    // ----------------------------------------------------------------- helpers

    private Venue findVenue(long vid) {
        return this.venueRepo.findById(vid)
                .orElseThrow(() -> new ResourceNotFoundException("Venue", "id", vid));
    }

    private static String normalizeType(String what) {
        return "service".equalsIgnoreCase(what) ? "service" : "food";
    }

    private static boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    private static void applyVenueFields(Venue venue, VenueDtoSave dto) {
        venue.setVenueName(dto.getVenueName().trim());
        venue.setPlace(dto.getPlace().trim());
        venue.setContact(dto.getContact().trim());
    }

    private static void validateVenueRequest(VenueRequest request) {
        VenueDtoSave dto = request.getVenueDto();
        if (dto == null || isBlank(dto.getVenueName()) || isBlank(dto.getPlace()) || isBlank(dto.getContact())) {
            throw new BadRequestException("Venue name, place and contact are required");
        }
        if (request.getEventDtoList() == null) request.setEventDtoList(new ArrayList<>());
        if (request.getFoodorServicesList() == null) request.setFoodorServicesList(new ArrayList<>());
        for (EventDto e : request.getEventDtoList()) {
            if (isBlank(e.getEventName())) throw new BadRequestException("Every event needs a name");
        }
        for (FoodorServiceDto f : request.getFoodorServicesList()) {
            if (isBlank(f.getServiceName())) throw new BadRequestException("Every food/service needs a name");
        }
    }

    private VenueDto toDto(Venue venue) {
        VenueDto dto = new VenueDto();
        dto.setId(venue.getId().intValue());
        dto.setVenueName(venue.getVenueName());
        dto.setPlace(venue.getPlace());
        dto.setContact(venue.getContact());
        if (venue.getUser() != null) {
            dto.setUserId(venue.getUser().getId());
            dto.setOwnerName(venue.getUser().getName());
        }
        dto.setEvents(venue.getEvents().stream().map(e -> {
            EventDto ed = new EventDto();
            ed.setId(e.getId());
            ed.setEventName(e.getEventName());
            ed.setEventCost(e.getEventCost());
            return ed;
        }).collect(Collectors.toList()));
        dto.setFoods(venue.getFoods().stream().map(f -> {
            FoodorServiceDto fd = new FoodorServiceDto();
            fd.setId(f.getId());
            fd.setServiceName(f.getServiceName());
            fd.setServiceCost(f.getServiceCost());
            fd.setWhat(f.getWhat());
            return fd;
        }).collect(Collectors.toList()));
        return dto;
    }
}
