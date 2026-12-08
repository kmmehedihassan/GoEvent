package com.example.eventlybackend.evently.services.impl;

import com.example.eventlybackend.evently.exception.BadRequestException;
import com.example.eventlybackend.evently.exception.ResourceNotFoundException;
import com.example.eventlybackend.evently.model.PersonalInfo;
import com.example.eventlybackend.evently.model.User;
import com.example.eventlybackend.evently.payloads.PersonalInfoDto;
import com.example.eventlybackend.evently.repository.PersonalInfoRepo;
import com.example.eventlybackend.evently.repository.UserRepo;
import com.example.eventlybackend.evently.services.PersonalInfoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
@Transactional
public class PersonalInfoServiceImpl implements PersonalInfoService {

    @Autowired
    private UserRepo userRepo;
    @Autowired
    private PersonalInfoRepo personalInfoRepo;

    @Override
    public PersonalInfoDto updateUserProfile(PersonalInfoDto dto, Integer uid) {
        PersonalInfo info = findOrCreate(uid);
        info.setFirstname(dto.getFirstname());
        info.setLastname(dto.getLastname());
        info.setEmail(dto.getEmail());
        info.setGender(dto.getGender());
        info.setPhone(dto.getPhone());
        info.setAddress(dto.getAddress());
        // keep the account email in sync with the profile email
        if (dto.getEmail() != null && !dto.getEmail().isBlank()) {
            info.getUser().setEmail(dto.getEmail().trim());
        }
        return toDto(this.personalInfoRepo.save(info));
    }

    @Override
    @Transactional(readOnly = true)
    public PersonalInfoDto getUserProfile(Integer uid) {
        User user = findUser(uid);
        return this.personalInfoRepo.findByUser(user).map(this::toDto).orElseGet(() -> {
            PersonalInfoDto dto = new PersonalInfoDto();
            dto.setEmail(user.getEmail());
            return dto;
        });
    }

    @Override
    public void updatePicture(Integer uid, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please choose an image");
        }
        String type = file.getContentType();
        if (type == null || !type.startsWith("image/")) {
            throw new BadRequestException("Only image files are allowed");
        }
        PersonalInfo info = findOrCreate(uid);
        try {
            info.setPicture(file.getBytes());
        } catch (IOException e) {
            throw new BadRequestException("Could not read the uploaded file");
        }
        info.setPictureType(type);
        this.personalInfoRepo.save(info);
    }

    @Override
    @Transactional(readOnly = true)
    public PersonalInfo getPicture(Integer uid) {
        PersonalInfo info = this.personalInfoRepo.findByUser(findUser(uid)).orElse(null);
        if (info == null || info.getPicture() == null || info.getPicture().length == 0) {
            return null;
        }
        return info;
    }

    private User findUser(Integer uid) {
        return this.userRepo.findById(uid)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", uid));
    }

    private PersonalInfo findOrCreate(Integer uid) {
        User user = findUser(uid);
        return this.personalInfoRepo.findByUser(user).orElseGet(() -> {
            PersonalInfo info = new PersonalInfo();
            info.setUser(user);
            info.setEmail(user.getEmail());
            return info;
        });
    }

    private PersonalInfoDto toDto(PersonalInfo info) {
        PersonalInfoDto dto = new PersonalInfoDto();
        dto.setFirstname(info.getFirstname());
        dto.setLastname(info.getLastname());
        dto.setEmail(info.getEmail());
        dto.setGender(info.getGender());
        dto.setPhone(info.getPhone());
        dto.setAddress(info.getAddress());
        dto.setHasPicture(info.getPicture() != null && info.getPicture().length > 0);
        return dto;
    }
}
