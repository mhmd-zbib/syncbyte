package dev.syncbyte.module.lesson.controller;

import dev.syncbyte.module.auth.entity.User;
import dev.syncbyte.module.lesson.dto.LessonCreateRequest;
import dev.syncbyte.module.lesson.dto.LessonResponse;
import dev.syncbyte.module.lesson.dto.LessonUpdateRequest;
import dev.syncbyte.module.lesson.dto.VideoStatusUpdateRequest;
import dev.syncbyte.module.lesson.service.LessonService;
import dev.syncbyte.security.annotation.AuthenticatedUser;
import dev.syncbyte.security.annotation.PublicApi;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/v1/lessons")
@RequiredArgsConstructor
@Tag(name = "Lessons", description = "Manage lessons within a course")
public class LessonController {

    private final LessonService lessonService;

    @PostMapping
    @Operation(summary = "Create a lesson", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<LessonResponse> createLesson(
            @Valid @RequestBody LessonCreateRequest request,
            @AuthenticatedUser User user
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(lessonService.createLesson(request, user));
    }

    @GetMapping
    @PublicApi
    @Operation(summary = "List lessons for a course")
    public ResponseEntity<List<LessonResponse>> getLessons(
            @RequestParam UUID courseId
    ) {
        return ResponseEntity.ok(lessonService.getLessonsByCourse(courseId));
    }

    @PatchMapping("/{id}")
    @Operation(summary = "Update lesson title, description, or position", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<LessonResponse> updateLesson(
            @PathVariable UUID id,
            @Valid @RequestBody LessonUpdateRequest request,
            @AuthenticatedUser User user
    ) {
        return ResponseEntity.ok(lessonService.updateLesson(id, request, user));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a lesson", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> deleteLesson(
            @PathVariable UUID id,
            @AuthenticatedUser User user
    ) {
        lessonService.deleteLesson(id, user);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/video-status")
    @Operation(summary = "Mark video upload as complete", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<LessonResponse> updateVideoStatus(
            @PathVariable UUID id,
            @Valid @RequestBody VideoStatusUpdateRequest request,
            @AuthenticatedUser User user
    ) {
        return ResponseEntity.ok(lessonService.updateVideoStatus(id, request, user));
    }
}
