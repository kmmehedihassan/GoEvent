package com.example.eventlybackend.evently.repository;

import com.example.eventlybackend.evently.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepo extends JpaRepository<User, Integer> {

    Optional<User> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    List<User> findAllByOrderByIdAsc();
}
