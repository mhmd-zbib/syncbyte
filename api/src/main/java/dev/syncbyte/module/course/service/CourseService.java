package dev.syncbyte.module.course.service;

import dev.syncbyte.common.dto.PagedResponse;
import dev.syncbyte.module.content.entity.Content;
import dev.syncbyte.module.content.repository.ContentRepository;
import dev.syncbyte.module.content.service.ContentService;
import dev.syncbyte.module.course.dto.CourseCreateRequest;
import dev.syncbyte.module.course.dto.CourseCreateResponse;
import dev.syncbyte.module.course.dto.CourseFilterRequest;
import dev.syncbyte.module.course.dto.CourseListResponse;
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

    private String generateSlug(String title) {
        return title
                .toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "")
                .concat("-" + UUID.randomUUID().toString().substring(0, 8));
    }
}
