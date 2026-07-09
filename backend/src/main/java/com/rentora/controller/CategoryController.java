package com.rentora.controller;

import com.rentora.dto.response.ApiResponse;
import com.rentora.dto.response.CategoryResponse;
import com.rentora.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    // ── GET /api/v1/categories — public ───────────────────────
    // Used by Step1BasicInfo.jsx and EditListingPage.jsx
    // Replaces the hardcoded 17-item CATEGORIES array in both files
    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getAllCategories() {
        List<CategoryResponse> categories = categoryService.getAllCategories();
        return ResponseEntity.ok(ApiResponse.success("Categories fetched successfully", categories));
    }

    // ── GET /api/v1/categories/{id} — public ──────────────────
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryResponse>> getCategoryById(@PathVariable Long id) {
        CategoryResponse category = categoryService.getCategoryById(id);
        return ResponseEntity.ok(ApiResponse.success("Category fetched successfully", category));
    }
}