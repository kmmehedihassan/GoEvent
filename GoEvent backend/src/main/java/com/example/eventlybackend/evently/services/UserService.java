package com.example.eventlybackend.evently.services;

import com.example.eventlybackend.evently.payloads.LoginDto;
import com.example.eventlybackend.evently.payloads.UserDto;

import java.util.List;

public interface UserService {

    UserDto createUser(UserDto user);

    UserDto updateUser(UserDto user, Integer userId);

    UserDto getUserById(Integer userId);

    List<UserDto> getAllUsers();

    /** Deletes a user together with their venues, bookings and profile. */
    void deleteUser(Integer userId);

    UserDto registerUser(LoginDto userDto);

    /** @return the user or null when no user has that name. */
    UserDto getUserByUsername(String username);

    /** @return the user when the credentials are valid, otherwise null. */
    UserDto authenticate(String username, String password);
}
