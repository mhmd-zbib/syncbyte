package dev.syncbyte.module.media.dto;

public record StartMultipartRequest(
        String filename,
        String contentType,
        long size
) {
}
