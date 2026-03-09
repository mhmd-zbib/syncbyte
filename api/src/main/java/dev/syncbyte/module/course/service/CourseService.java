package dev.syncbyte.module.course.service;

import dev.syncbyte.common.dto.PagedResponse;
import dev.syncbyte.common.exception.AppException;
import dev.syncbyte.module.content.entity.Content;
import dev.syncbyte.module.content.service.ContentService;
import org.springframework.http.HttpStatus;
import dev.syncbyte.module.course.dto.CourseCreateRequest;
import dev.syncbyte.module.course.dto.CourseCreateResponse;
import dev.syncbyte.module.course.dto.CourseFilterRequest;
import dev.syncbyte.module.course.dto.CourseListResponse;
import dev.syncbyte.module.course.dto.CourseSuggestionResponse;
import dev.syncbyte.module.course.dto.CourseUpdateRequest;
import dev.syncbyte.module.course.dto.CourseStatusUpdateRequest;
import dev.syncbyte.module.course.entity.Course;
import dev.syncbyte.module.course.enums.CourseStatus;
import dev.syncbyte.module.course.mapper.CourseMapper;
import dev.syncbyte.module.course.repository.CourseRepository;
import dev.syncbyte.module.auth.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final ContentService contentService;
    private final CourseMapper courseMapper;

    @Transactional(readOnly = true)
    public PagedResponse<CourseListResponse> getCourses(CourseFilterRequest filter, Pageable pageable) {
        Page<CourseListResponse> page = courseRepository
                .findCourses(
                        CourseStatus.PUBLISHED,
                        filter.level(),
                        filter.category(),
                        filter.language(),
                        filter.search(),
                        pageable
                )
                .map(courseMapper::toCourseListResponse);

        return new PagedResponse<>(page);
    }

    /**
     * Get search suggestions for autocomplete functionality
     * Returns up to 10 courses matching the query, ordered by relevance and popularity
     */
    @Transactional(readOnly = true)
    public List<CourseSuggestionResponse> getSearchSuggestions(String query) {
        if (query == null || query.trim().isEmpty()) {
            return List.of();
        }

        List<Course> suggestions = courseRepository.findSuggestions(
                CourseStatus.PUBLISHED,
                query.trim()
        );

        return suggestions.stream()
                .map(courseMapper::toCourseSuggestionResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CourseListResponse getCourseBySlug(String slug) {
        Course course = courseRepository.findBySlugAndStatus(slug, CourseStatus.PUBLISHED)
                .orElseThrow(() -> new AppException("Course not found: " + slug, HttpStatus.NOT_FOUND));
        return courseMapper.toCourseListResponse(course);
    }

    @Transactional(readOnly = true)
    public List<CourseListResponse> getInstructorCourses(User user) {
        return courseRepository.findByContentUserId(user.getId())
                .stream()
                .map(courseMapper::toCourseListResponse)
                .toList();
    }

    @Transactional
    public CourseCreateResponse createCourse(CourseCreateRequest request, User user) {
        Content content = contentService.createContent(user);

        String slug = generateSlug(request.title());

        Course course = new Course();
        course.setContent(content);
        course.setTitle(request.title());
        course.setDescription(request.description());
        course.setSlug(slug);
        course.setStatus(CourseStatus.DRAFT);
        course.setLevel(request.level());
        course.setCategory(request.category());
        course.setLanguage(request.language());
        course.setThumbnailUrl(request.thumbnailUrl());
        course.setDurationMinutes(request.durationMinutes());
        course.setEnrolledCount(0);
        course.setLessonCount(0);
        course.setRatingCount(0);
        course.setAverageRating(0.0);

        Course savedCourse = courseRepository.save(course);

        return courseMapper.toCourseCreateResponse(savedCourse);
    }

    @Transactional
    public CourseListResponse updateCourse(UUID courseId, CourseUpdateRequest request, User user) {
        Course course = courseRepository.findByIdWithContent(courseId)
                .orElseThrow(() -> new AppException("Course not found", HttpStatus.NOT_FOUND));

        if (!course.getContent().getUser().getId().equals(user.getId())) {
            throw new AppException("You do not have permission to edit this course", HttpStatus.FORBIDDEN);
        }

        if (request.title() != null && !request.title().isBlank()) {
            course.setTitle(request.title());
        }
        if (request.description() != null) {
            course.setDescription(request.description());
        }
        if (request.level() != null) {
            course.setLevel(request.level());
        }
        if (request.category() != null) {
            course.setCategory(request.category());
        }
        if (request.language() != null) {
            course.setLanguage(request.language());
        }
        if (request.thumbnailUrl() != null) {
            course.setThumbnailUrl(request.thumbnailUrl());
        }
        if (request.durationMinutes() != null) {
            course.setDurationMinutes(request.durationMinutes());
        }

        Course saved = courseRepository.save(course);
        return courseMapper.toCourseListResponse(saved);
    }

    @Transactional
    public CourseListResponse updateCourseStatus(UUID courseId, CourseStatusUpdateRequest request, User user) {
        Course course = courseRepository.findByIdWithContent(courseId)
                .orElseThrow(() -> new AppException("Course not found", HttpStatus.NOT_FOUND));

        if (!course.getContent().getUser().getId().equals(user.getId())) {
            throw new AppException("You do not have permission to modify this course", HttpStatus.FORBIDDEN);
        }

        course.setStatus(request.status());
        Course saved = courseRepository.save(course);
        return courseMapper.toCourseListResponse(saved);
    }

    private String generateSlug(String title) {
        return title
                .toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "")
                .concat("-" + UUID.randomUUID().toString().substring(0, 8));
    }
}
