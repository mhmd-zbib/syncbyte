package dev.syncbyte.module.media.mapper;

import dev.syncbyte.common.enums.UploadStatus;
import dev.syncbyte.module.media.dto.StartMultipartRequest;
import dev.syncbyte.module.media.dto.UploadStatusResponse;
import dev.syncbyte.module.media.entity.UploadSession;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Component
public class UploadSessionMapper {

    public UploadSession toEntity(StartMultipartRequest request, String uploadId,
                                  String objectKey, String bucket, long partSize, long totalParts) {
        return UploadSession.builder()
                .uploadId(uploadId)
                .lessonId(request.lessonId())
                .objectKey(objectKey)
                .bucket(bucket)
                .filename(request.filename())
                .contentType(request.contentType())
                .totalSize(request.size())
                .partSize(partSize)
                .totalParts(totalParts)
                .checksum(request.checksum())
                .expiresAt(Instant.now().plus(24, ChronoUnit.HOURS))
                .status(UploadStatus.INITIATED)
                .build();
    }

    public UploadStatusResponse toStatusResponse(UploadSession session) {
        return new UploadStatusResponse(
                session.getUploadId(),
                session.getObjectKey(),
                session.getFilename(),
                session.getContentType(),
                session.getTotalSize(),
                session.getPartSize(),
                session.getTotalParts(),
                session.getStatus()
        );
    }
}
