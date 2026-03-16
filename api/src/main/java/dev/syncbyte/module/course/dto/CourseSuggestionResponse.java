package dev.syncbyte.module.course.dto;

import lombok.Builder;
import lombok.Getter;


@Getter
@Builder
public class CourseSuggestionResponse {
    private String id;
    private String slug;
    private String title;
    private String thumbnailUrl;
    private String category;
    private int enrolledCount;
    private double averageRating;
}

