package com.bookshare.api.service;

import java.util.*;
import org.springframework.stereotype.Service;

@Service
public class CatalogService {
    private static final Map<String, List<String>> CITIES = new LinkedHashMap<String, List<String>>();
    public static final List<String> CATEGORIES = Arrays.asList(
            "كتب مدرسية", "روايات", "كتب دينية", "علوم ومعرفة", "تاريخ وجغرافيا",
            "أدب وشعر", "لغات", "قصص أطفال", "فنون", "تقنية وبرمجة",
            "كتب جامعية", "كتب تطوير ذاتي", "أخرى");

    static {
        CITIES.put("فلسطين", Arrays.asList("رام الله", "جنين", "نابلس", "الخليل", "غزة", "خان يونس", "القدس"));
        CITIES.put("الأردن", Arrays.asList("عمان", "إربد", "الزرقاء", "السلط", "العقبة"));
        CITIES.put("لبنان", Arrays.asList("بيروت", "طرابلس", "صيدا", "زحلة", "بعلبك"));
        CITIES.put("سوريا", Arrays.asList("دمشق", "حلب", "حمص", "اللاذقية"));
        CITIES.put("مصر", Arrays.asList("القاهرة", "الجيزة", "الإسكندرية", "المنصورة"));
        CITIES.put("الإمارات", Arrays.asList("دبي", "أبوظبي", "الشارقة", "عجمان"));
    }

    public List<String> countries() {
        return new ArrayList<String>(CITIES.keySet());
    }

    public List<String> cities(String country) {
        if (country == null || country.trim().isEmpty()) {
            List<String> all = new ArrayList<String>();
            for (List<String> list : CITIES.values()) all.addAll(list);
            return all;
        }
        List<String> found = CITIES.get(country.trim());
        return found == null ? Collections.<String>emptyList() : new ArrayList<String>(found);
    }

    public List<String> categories() {
        return new ArrayList<String>(CATEGORIES);
    }
}
