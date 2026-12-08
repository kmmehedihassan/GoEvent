package com.example.eventlybackend.evently.services;

import com.example.eventlybackend.evently.model.PersonalInfo;
import com.example.eventlybackend.evently.payloads.PersonalInfoDto;
import org.springframework.web.multipart.MultipartFile;

public interface PersonalInfoService {

    PersonalInfoDto updateUserProfile(PersonalInfoDto personalInfoDto, Integer uid);

    PersonalInfoDto getUserProfile(Integer uid);

    void updatePicture(Integer uid, MultipartFile file);

    /** @return the profile (with picture) or null when the user has no picture. */
    PersonalInfo getPicture(Integer uid);
}
