package com.rentora.dto.response;

import com.rentora.model.Category;
import lombok.Data;

@Data
public class CategoryResponse {

    private Long   id;
    private String name;
    private String slug;
    private String icon;

    public static CategoryResponse from(Category c) {
        CategoryResponse r = new CategoryResponse();
        r.setId(c.getId());
        r.setName(c.getName());
        r.setSlug(c.getSlug());
        r.setIcon(c.getIcon());
        return r;
    }
}