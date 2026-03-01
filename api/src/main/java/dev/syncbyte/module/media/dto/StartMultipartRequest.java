package dev.syncbyte.module.media.dto;

import dev.syncbyte.common.enums.ContentType;

public record StartMultipartRequest(
        String filename,
        ContentType contentType,
        long size
) {
}
