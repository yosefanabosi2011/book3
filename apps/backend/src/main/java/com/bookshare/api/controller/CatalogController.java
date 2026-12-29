package com.bookshare.api.controller;

import com.bookshare.api.service.CatalogService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
public class CatalogController {
    private final CatalogService catalog;

    public CatalogController(CatalogService catalog) { this.catalog = catalog; }

    @GetMapping("/api/countries")
    public List<String> countries() { return catalog.countries(); }

    @GetMapping("/api/cities")
    public List<String> cities(@RequestParam(required = false) String country) {
        return catalog.cities(country);
    }

    @GetMapping("/api/categories")
    public List<String> categories() { return catalog.categories(); }
}
