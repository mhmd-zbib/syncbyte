package dev.syncbyte.module.course.controller;

import dev.syncbyte.common.dto.PagedResponse;
import dev.syncbyte.module.course.dto.CourseCreateRequest;
import dev.syncbyte.module.course.dto.CourseCreateResponse;
import dev.syncbyte.module.course.dto.CourseFilterRequest;
import dev.syncbyte.module.course.dto.CourseListResponse;
import dev.syncbyte.module.course.dto.CourseSuggestionResponse;
import dev.syncbyte.module.course.dto.CourseUpdateRequest;
import dev.syncbyte.module.course.dto.CourseStatusUpdateRequest;
import dev.syncbyte.module.course.enums.CourseLevel;
import dev.syncbyte.module.course.service.CourseService;
import dev.syncbyte.module.auth.entity.User;
import dev.syncbyte.security.annotation.AuthenticatedUser;
import dev.syncbyte.security.annotation.PublicApi;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/v1/courses")
@RequiredArgsConstructor
@Tag(name = "Courses", description = "Browse and discover published courses")
public class CourseController {

    private final CourseService courseService;

    @GetMapping("/search/suggestions")
    @PublicApi
    @Operation(
            summary = "Get search suggestions",
            description = "Returns autocomplete suggestions for course search queries. Maximum 10 results ordered by relevance and popularity."
    )
    public ResponseEntity<List<CourseSuggestionResponse>> getSearchSuggestions(
            @RequestParam(required = false) String q
    ) {
        List<CourseSuggestionResponse> suggestions = courseService.getSearchSuggestions(q);
        return ResponseEntity.ok(suggestions);
    }

    @GetMapping
    @PublicApi
    @Operation(
            summary = "List courses",
            description = "Returns a paginated list of published courses with optional filters"
    )
    public ResponseEntity<PagedResponse<CourseListResponse>> getCourses(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) CourseLevel level,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String language,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "updatedAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        Sort sort = sortDir.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);
        CourseFilterRequest filter = new CourseFilterRequest(search, level, category, language);

        return ResponseEntity.ok(courseService.getCourses(filter, pageable));
    }

    @GetMapping("/mine")
    @Operation(
            summary = "Get instructor's own courses",
            description = "Returns all courses created by the authenticated user, regardless of status",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    public ResponseEntity<List<CourseListResponse>> getMyCourses(@AuthenticatedUser User user) {
        return ResponseEntity.ok(courseService.getInstructorCourses(user));
    }

    @GetMapping("/{slug}")
    @PublicApi
    @Operation(
            summary = "Get course by slug",
            description = "Returns a single published course by its unique slug"
    )
    public ResponseEntity<CourseListResponse> getCourseBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(courseService.getCourseBySlug(slug));
    }

    @PostMapping
    @Operation(
            summary = "Create a new course",
            description = "Creates a new course in DRAFT status. Only authenticated instructors can create courses",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    public ResponseEntity<CourseCreateResponse> createCourse(
            @Valid @RequestBody CourseCreateRequest request,
            @AuthenticatedUser User user
    ) {
        CourseCreateResponse response = courseService.createCourse(request, user);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/{id}")
    @Operation(
            summary = "Update course details",
            description = "Updates an existing course's details. Only the course owner can update it.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    public ResponseEntity<CourseListResponse> updateCourse(
            @PathVariable UUID id,
            @Valid @RequestBody CourseUpdateRequest request,
            @AuthenticatedUser User user
    ) {
        return ResponseEntity.ok(courseService.updateCourse(id, request, user));
    }

    @PatchMapping("/{id}/status")
    @Operation(
            summary = "Update course status",
            description = "Publish, unpublish, or archive a course. Only the course owner can change the status.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    public ResponseEntity<CourseListResponse> updateCourseStatus(
            @PathVariable UUID id,
            @Valid @RequestBody CourseStatusUpdateRequest request,
            @AuthenticatedUser User user
    ) {
        return ResponseEntity.ok(courseService.updateCourseStatus(id, request, user));
    }
}

