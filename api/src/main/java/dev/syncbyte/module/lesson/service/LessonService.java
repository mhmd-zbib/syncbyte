package dev.syncbyte.module.lesson.service;

import dev.syncbyte.common.exception.AppException;
import dev.syncbyte.module.auth.entity.User;
import dev.syncbyte.module.course.entity.Course;
import dev.syncbyte.module.course.repository.CourseRepository;
import dev.syncbyte.module.lesson.dto.LessonCreateRequest;
import dev.syncbyte.module.lesson.dto.LessonResponse;
import dev.syncbyte.module.lesson.dto.LessonUpdateRequest;
import dev.syncbyte.module.lesson.dto.VideoStatusUpdateRequest;
import dev.syncbyte.module.lesson.entity.Lesson;
import dev.syncbyte.module.lesson.enums.LessonStatus;
import dev.syncbyte.module.lesson.enums.VideoStatus;
import dev.syncbyte.module.lesson.mapper.LessonMapper;
import dev.syncbyte.module.lesson.repository.LessonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LessonService {

    private final LessonRepository lessonRepository;
    private final CourseRepository courseRepository;
    private final LessonMapper lessonMapper;

    @Transactional
    public LessonResponse createLesson(LessonCreateRequest request, User user) {
        Course course = courseRepository.findByIdWithContent(request.courseId())
                .orElseThrow(() -> new AppException("Course not found", HttpStatus.NOT_FOUND));

        assertOwnership(course, user);

        Lesson lesson = new Lesson();
        lesson.setCourse(course);
        lesson.setTitle(request.title());
        lesson.setDescription(request.description());
        lesson.setPosition(request.position());
        lesson.setStatus(LessonStatus.DRAFT);
        lesson.setVideoStatus(VideoStatus.PENDING);
        lesson.setDurationSeconds(0);

        Lesson saved = lessonRepository.save(lesson);

        course.setLessonCount(course.getLessonCount() + 1);
        courseRepository.save(course);

        return lessonMapper.toLessonResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<LessonResponse> getLessonsByCourse(UUID courseId) {
        courseRepository.findById(courseId)
                .orElseThrow(() -> new AppException("Course not found", HttpStatus.NOT_FOUND));

        return lessonRepository.findByCourseIdOrderByPositionAsc(courseId)
                .stream()
                .map(lessonMapper::toLessonResponse)
                .toList();
    }

    @Transactional
    public LessonResponse updateLesson(UUID id, LessonUpdateRequest request, User user) {
        Lesson lesson = findWithOwnershipCheck(id, user);

        if (request.title() != null) lesson.setTitle(request.title());
        if (request.description() != null) lesson.setDescription(request.description());
        if (request.position() != null) lesson.setPosition(request.position());

        return lessonMapper.toLessonResponse(lessonRepository.save(lesson));
    }

    @Transactional
    public void deleteLesson(UUID id, User user) {
        Lesson lesson = findWithOwnershipCheck(id, user);
        Course course = lesson.getCourse();
        lessonRepository.delete(lesson);

        int count = Math.max(0, course.getLessonCount() - 1);
        course.setLessonCount(count);
        courseRepository.save(course);
    }

    @Transactional
    public LessonResponse updateVideoStatus(UUID id, VideoStatusUpdateRequest request, User user) {
        Lesson lesson = findWithOwnershipCheck(id, user);
        lesson.setVideoStatus(request.status());
        return lessonMapper.toLessonResponse(lessonRepository.save(lesson));
    }

    // Called from MediaService after generating presigned URL — saves objectKey so backend knows what was uploaded
    @Transactional
    public void saveVideoKey(UUID lessonId, String videoKey) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new AppException("Lesson not found", HttpStatus.NOT_FOUND));
        lesson.setVideoKey(videoKey);
        lessonRepository.save(lesson);
    }

    private Lesson findWithOwnershipCheck(UUID id, User user) {
        Lesson lesson = lessonRepository.findByIdWithCourse(id)
                .orElseThrow(() -> new AppException("Lesson not found", HttpStatus.NOT_FOUND));
        assertOwnership(lesson.getCourse(), user);
        return lesson;
    }

    private void assertOwnership(Course course, User user) {
        UUID ownerId = course.getContent().getUser().getId();
        if (!ownerId.equals(user.getId())) {
            throw new AppException("You do not have permission to modify this course", HttpStatus.FORBIDDEN);
        }
    }
}
