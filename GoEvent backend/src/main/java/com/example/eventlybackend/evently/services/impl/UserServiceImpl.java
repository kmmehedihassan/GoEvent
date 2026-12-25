package com.example.eventlybackend.evently.services.impl;

import com.example.eventlybackend.evently.exception.BadRequestException;
import com.example.eventlybackend.evently.exception.ResourceNotFoundException;
import com.example.eventlybackend.evently.model.User;
import com.example.eventlybackend.evently.model.Venue;
import com.example.eventlybackend.evently.payloads.LoginDto;
import com.example.eventlybackend.evently.payloads.UserDto;
import com.example.eventlybackend.evently.repository.BookingRepo;
import com.example.eventlybackend.evently.repository.PersonalInfoRepo;
import com.example.eventlybackend.evently.repository.UserRepo;
import com.example.eventlybackend.evently.repository.VenueRepo;
import com.example.eventlybackend.evently.services.UserService;
import com.example.eventlybackend.evently.services.VenueService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
public class UserServiceImpl implements UserService {

    /** Roles a visitor may pick when registering. Admins are created by the server only. */
    private static final Set<String> PUBLIC_ROLES = Set.of("user", "organizer");
    private static final Set<String> ALL_ROLES = Set.of("user", "organizer", "admin");

    @Autowired
    private UserRepo userRepo;
    @Autowired
    private BookingRepo bookingRepo;
    @Autowired
    private VenueRepo venueRepo;
    @Autowired
    private PersonalInfoRepo personalInfoRepo;
    @Autowired
    private VenueService venueService;
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public UserDto createUser(UserDto userDto) {
        if (this.userRepo.existsByNameIgnoreCase(userDto.getName().trim())) {
            throw new BadRequestException("Username already exists");
        }
        if (userDto.getPassword() == null || userDto.getPassword().length() < 6) {
            throw new BadRequestException("Password must be at least 6 characters");
        }
        User user = new User();
        user.setName(userDto.getName().trim());
        user.setEmail(userDto.getEmail() == null ? null : userDto.getEmail().trim());
        user.setPassword(this.passwordEncoder.encode(userDto.getPassword()));
        user.setRole(checkRole(userDto.getRole(), ALL_ROLES));
        return toDto(this.userRepo.save(user));
    }

    @Override
    public UserDto updateUser(UserDto userDto, Integer userId) {
        User user = findUser(userId);
        String newName = userDto.getName().trim();
        if (!newName.equalsIgnoreCase(user.getName()) && this.userRepo.existsByNameIgnoreCase(newName)) {
            throw new BadRequestException("Username already exists");
        }
        user.setName(newName);
        user.setEmail(userDto.getEmail() == null ? null : userDto.getEmail().trim());
        if (userDto.getPassword() != null && !userDto.getPassword().isBlank()) {
            user.setPassword(this.passwordEncoder.encode(userDto.getPassword()));
        }
        user.setRole(checkRole(userDto.getRole(), ALL_ROLES));
        return toDto(this.userRepo.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto getUserById(Integer userId) {
        return toDto(findUser(userId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserDto> getAllUsers() {
        return this.userRepo.findAllByOrderByIdAsc().stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    public void deleteUser(Integer userId) {
        User user = findUser(userId);
        // bookings made by the user
        this.bookingRepo.deleteAll(this.bookingRepo.findByUser(user));
        this.bookingRepo.flush();
        // venues owned by the user (and their bookings, events, foods)
        for (Venue venue : this.venueRepo.findByUser(user)) {
            this.venueService.deleteVenue(venue.getId());
        }
        this.personalInfoRepo.findByUser(user).ifPresent(this.personalInfoRepo::delete);
        this.userRepo.delete(user);
    }

    @Override
    public UserDto registerUser(LoginDto dto) {
        String name = dto.getName() == null ? "" : dto.getName().trim();
        if (name.length() < 3) {
            throw new BadRequestException("Username must be at least 3 characters");
        }
        if (dto.getEmail() == null || !dto.getEmail().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new BadRequestException("Please enter a valid email address");
        }
        if (dto.getPassword() == null || dto.getPassword().length() < 6) {
            throw new BadRequestException("Password must be at least 6 characters");
        }
        if (this.userRepo.existsByNameIgnoreCase(name)) {
            throw new BadRequestException("Username already exists");
        }
        User user = new User();
        user.setName(name);
        user.setEmail(dto.getEmail().trim());
        user.setPassword(this.passwordEncoder.encode(dto.getPassword()));
        user.setRole(checkRole(dto.getRole(), PUBLIC_ROLES));
        return toDto(this.userRepo.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto getUserByUsername(String username) {
        return this.userRepo.findByNameIgnoreCase(username).map(this::toDto).orElse(null);
    }

    @Override
    public UserDto authenticate(String username, String password) {
        if (username == null || password == null) return null;
        User user = this.userRepo.findByNameIgnoreCase(username.trim()).orElse(null);
        if (user == null || user.getPassword() == null) return null;

        String stored = user.getPassword();
        boolean hashed = stored.startsWith("$2a$") || stored.startsWith("$2b$") || stored.startsWith("$2y$");
        if (hashed) {
            return this.passwordEncoder.matches(password, stored) ? toDto(user) : null;
        }
        // Legacy account saved with a plain-text password: check it and upgrade to a hash.
        if (stored.equals(password)) {
            user.setPassword(this.passwordEncoder.encode(password));
            this.userRepo.save(user);
            return toDto(user);
        }
        return null;
    }

    private User findUser(Integer userId) {
        return this.userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }

    private static String checkRole(String role, Set<String> allowed) {
        String r = role == null ? "" : role.trim().toLowerCase();
        if (!allowed.contains(r)) {
            throw new BadRequestException("Please select a valid role");
        }
        return r;
    }

    private UserDto toDto(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        return dto;
    }
}
