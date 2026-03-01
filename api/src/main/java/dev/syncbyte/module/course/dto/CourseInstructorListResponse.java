package dev.syncbyte.module.course.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CourseInstructorListResponse {
    private String name;
    private String avatarUrl;
}
