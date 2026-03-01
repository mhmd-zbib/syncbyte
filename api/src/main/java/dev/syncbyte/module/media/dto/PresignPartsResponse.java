package dev.syncbyte.module.media.dto;

import java.util.List;

public record PresignPartsResponse(
        List<PresignPart> parts
) {
    public record PresignPart(
            int partNumber,
            String url
    ) {
    }
}