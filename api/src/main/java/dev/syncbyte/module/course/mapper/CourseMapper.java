package dev.syncbyte.module.course.mapper;

import dev.syncbyte.module.content.entity.Content;
import dev.syncbyte.module.course.dto.CourseCreateResponse;
import dev.syncbyte.module.course.dto.CourseInstructorListResponse;
import dev.syncbyte.module.course.dto.CourseListResponse;
import dev.syncbyte.module.course.dto.CourseSuggestionResponse;
import dev.syncbyte.module.course.entity.Course;
import dev.syncbyte.module.profile.entity.Profile;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface CourseMapper {

    @Mapping(target = "id", expression = "java(course.getId().toString())")
    @Mapping(target = "instructor", source = "course.content")
    @Mapping(target = "updatedAt", source = "course.updatedAt")
    CourseListResponse toCourseListResponse(Course course);

    @Mapping(target = "id", expression = "java(course.getId().toString())")
    @Mapping(target = "instructor", source = "course.content")
    @Mapping(target = "createdAt", source = "course.createdAt")
    CourseCreateResponse toCourseCreateResponse(Course course);

    @Mapping(target = "id", expression = "java(course.getId().toString())")
    CourseSuggestionResponse toCourseSuggestionResponse(Course course);

    @Mapping(target = "name", expression = "java(fullName(content.getUser().getProfile()))")
    @Mapping(target = "avatarUrl", expression = "java(content.getUser().getProfile() != null ? content.getUser().getProfile().getProfilePictureUrl() : null)")
    CourseInstructorListResponse toInstructorResponse(Content content);

    default String fullName(Profile profile) {
        if (profile == null) return null;
        return (profile.getFirstName() + " " + profile.getLastName()).trim();
    }
}
