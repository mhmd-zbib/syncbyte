package dev.syncbyte.module.media.dto;

import java.util.List;

public record CompleteMultipartRequest(
        String uploadId,
        String objectKey,
        List<Part> parts
) {
    public record Part(
            int partNumber,
            String etag
    ) {
    }
}