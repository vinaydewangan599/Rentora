package com.rentora.dto.response;

import lombok.Data;
import org.springframework.data.domain.Page;

import java.util.List;

@Data
public class PagedResponse<T> {

    private List<T>  content;
    private int      page;
    private int      size;
    private long     totalElements;
    private int      totalPages;
    private boolean  last;
    private boolean  first;

    // ── Static factory from Spring Page ───────────────────────
    public static <T> PagedResponse<T> from(Page<T> springPage) {
        PagedResponse<T> r = new PagedResponse<>();
        r.setContent(springPage.getContent());
        r.setPage(springPage.getNumber());
        r.setSize(springPage.getSize());
        r.setTotalElements(springPage.getTotalElements());
        r.setTotalPages(springPage.getTotalPages());
        r.setLast(springPage.isLast());
        r.setFirst(springPage.isFirst());
        return r;
    }
}