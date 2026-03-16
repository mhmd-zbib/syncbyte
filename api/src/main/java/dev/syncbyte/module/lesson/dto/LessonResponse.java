package dev.syncbyte.module.lesson.dto;

import dev.syncbyte.module.lesson.enums.LessonStatus;
import dev.syncbyte.module.lesson.enums.VideoStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class LessonResponse {
    private String id;
    private String courseId;
    private String title;
    private String description;
    private int position;
    private LessonStatus status;
    private VideoStatus videoStatus;
    private String videoKey;
    private String hlsKey;
    private int durationSeconds;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
