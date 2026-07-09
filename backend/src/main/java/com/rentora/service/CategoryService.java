package com.rentora.service;

import com.rentora.dto.response.CategoryResponse;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    // ── Get all categories ─────────────────────────────────────
    // Used by Step1BasicInfo and EditListingPage dropdowns
    // Replaces the hardcoded CATEGORIES array in both frontend files
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAll()
                .stream()
                .map(CategoryResponse::from)
                .toList();
    }

    // ── Get single category by ID ──────────────────────────────
    // Used internally by ListingService for validation
    public CategoryResponse getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .map(CategoryResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
    }

    // ── Get single category by slug ────────────────────────────
    // Used by BrowsePage filter — frontend passes slug in URL params
    public CategoryResponse getCategoryBySlug(String slug) {
        return categoryRepository.findBySlug(slug)
                .map(CategoryResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with slug: " + slug));
    }
}