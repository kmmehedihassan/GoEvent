package com.example.eventlybackend.evently.controller;

import com.example.eventlybackend.evently.model.PersonalInfo;
import com.example.eventlybackend.evently.payloads.ApiResponse;
import com.example.eventlybackend.evently.payloads.PersonalInfoDto;
import com.example.eventlybackend.evently.services.PersonalInfoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * Profile details and profile picture of a user.
 */
@RestController
@RequestMapping("/api/personalInfo")
public class PersonalInfoController {

    @Autowired
    private PersonalInfoService personalInfoService;

    @PostMapping("/{userId}")
    public ResponseEntity<PersonalInfoDto> updateProfile(@RequestBody PersonalInfoDto dto, @PathVariable("userId") Integer uid) {
        return ResponseEntity.ok(this.personalInfoService.updateUserProfile(dto, uid));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<PersonalInfoDto> getProfile(@PathVariable Integer userId) {
        return ResponseEntity.ok(this.personalInfoService.getUserProfile(userId));
    }

    @PostMapping(value = "/{userId}/picture", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse> uploadPicture(@PathVariable Integer userId, @RequestParam("file") MultipartFile file) {
        this.personalInfoService.updatePicture(userId, file);
        return ResponseEntity.ok(new ApiResponse("Profile picture updated", true));
    }

    @GetMapping("/{userId}/picture")
    public ResponseEntity<byte[]> getPicture(@PathVariable Integer userId) {
        PersonalInfo info = this.personalInfoService.getPicture(userId);
        if (info == null) {
            return ResponseEntity.notFound().build();
        }
        MediaType type = info.getPictureType() != null ? MediaType.parseMediaType(info.getPictureType()) : MediaType.IMAGE_JPEG;
        return ResponseEntity.ok().contentType(type).cacheControl(CacheControl.noCache()).body(info.getPicture());
    }
}
