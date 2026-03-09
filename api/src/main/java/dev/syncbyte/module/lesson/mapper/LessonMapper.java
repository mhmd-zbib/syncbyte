package dev.syncbyte.module.lesson.mapper;

import dev.syncbyte.module.lesson.dto.LessonResponse;
import dev.syncbyte.module.lesson.entity.Lesson;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface LessonMapper {

    @Mapping(target = "id", expression = "java(lesson.getId().toString())")
    @Mapping(target = "courseId", expression = "java(lesson.getCourse().getId().toString())")
    LessonResponse toLessonResponse(Lesson lesson);
}
