package com.example.eventlybackend.evently.controller;

import com.example.eventlybackend.evently.payloads.ApiResponse;
import com.example.eventlybackend.evently.payloads.LoginDto;
import com.example.eventlybackend.evently.payloads.UserDto;
import com.example.eventlybackend.evently.services.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Account management: register, login and admin user management.
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/add")
    public ResponseEntity<UserDto> createUser(@Valid @RequestBody UserDto userDto) {
        return new ResponseEntity<>(this.userService.createUser(userDto), HttpStatus.CREATED);
    }

    @PutMapping("/{userId}")
    public ResponseEntity<UserDto> updateUser(@Valid @RequestBody UserDto userDto, @PathVariable("userId") Integer uid) {
        return ResponseEntity.ok(this.userService.updateUser(userDto, uid));
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<ApiResponse> deleteUser(@PathVariable("userId") Integer uid) {
        this.userService.deleteUser(uid);
        return ResponseEntity.ok(new ApiResponse("User deleted successfully", true));
    }

    @GetMapping("/all")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(this.userService.getAllUsers());
    }

    @GetMapping("/{userId}")
    public ResponseEntity<UserDto> getSingleUser(@PathVariable Integer userId) {
        return ResponseEntity.ok(this.userService.getUserById(userId));
    }

    @GetMapping("/username/{userName}")
    public ResponseEntity<UserDto> getUserByName(@PathVariable String userName) {
        UserDto user = this.userService.getUserByUsername(userName);
        return user == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(user);
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse> registerUser(@RequestBody LoginDto user) {
        UserDto created = this.userService.registerUser(user);
        return ResponseEntity.ok(new ApiResponse("Registration successful. You can log in now.", true, created.getId(), created));
    }

    /** On success the response contains the user's id and, in {@code data}, the user. */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse> loginUser(@RequestBody LoginDto user) {
        UserDto existing = this.userService.authenticate(user.getName(), user.getPassword());
        if (existing == null) {
            return ResponseEntity.ok(new ApiResponse("Invalid username or password", false));
        }
        return ResponseEntity.ok(new ApiResponse("Log in successful", true, existing.getId(), existing));
    }
}
