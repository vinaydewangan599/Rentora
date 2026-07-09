package com.rentora.controller;

import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.rentora.dto.response.ApiResponse;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/media")
@RequiredArgsConstructor
public class MediaController {

    @Value("${cloudinary.cloud-name}")
    private String cloudName;

    @Value("${cloudinary.api-key}")
    private String apiKey;

    @Value("${cloudinary.api-secret}")
    private String apiSecret;

    @DeleteMapping("/delete")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Void>> deleteImage(
            @RequestBody DeleteImageRequest req) {
        try {
            Cloudinary cloudinary = new Cloudinary(ObjectUtils.asMap(
                    "cloud_name", cloudName,
                    "api_key",    apiKey,
                    "api_secret", apiSecret
            ));
            cloudinary.uploader().destroy(req.getPublicId(), ObjectUtils.emptyMap());
            return ResponseEntity.ok(ApiResponse.success("Image deleted", null));
        } catch (Exception e) {
            // Non-critical — return ok anyway so frontend isn't blocked
            return ResponseEntity.ok(ApiResponse.success("Delete attempted", null));
        }
    }

    @Data
    public static class DeleteImageRequest {
        private String publicId;
    }
}