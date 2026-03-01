package dev.syncbyte.module.course.controller;

import dev.syncbyte.common.dto.PagedResponse;
import dev.syncbyte.module.course.dto.CourseCreateRequest;
import dev.syncbyte.module.course.dto.CourseCreateResponse;
import dev.syncbyte.module.course.dto.CourseFilterRequest;
import dev.syncbyte.module.course.dto.CourseListResponse;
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

@RestController
@RequestMapping("/v1/courses")
@RequiredArgsConstructor
@Tag(name = "Courses", description = "Browse and discover published courses")
public class CourseController {

    private final CourseService courseService;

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
}

