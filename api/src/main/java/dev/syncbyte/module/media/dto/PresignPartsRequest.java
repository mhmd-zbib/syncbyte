package dev.syncbyte.module.media.dto;

import java.util.List;

public record PresignPartsRequest(
        String uploadId,
        String objectKey,
        List<Integer> parts
) {
}
