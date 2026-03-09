package dev.syncbyte.module.media.dto;

public record ChunkAckResponse(
        int partNumber,
        int uploadedChunks,
        int totalChunks,
        boolean allUploaded
) {
}
