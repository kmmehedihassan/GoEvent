package com.example.eventlybackend.evently.repository;

import com.example.eventlybackend.evently.model.PersonalInfo;
import com.example.eventlybackend.evently.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PersonalInfoRepo extends JpaRepository<PersonalInfo, Integer> {

    Optional<PersonalInfo> findByUser(User user);
}
