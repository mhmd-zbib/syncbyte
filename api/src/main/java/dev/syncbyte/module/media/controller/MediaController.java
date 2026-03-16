package dev.syncbyte.module.media.controller;

import dev.syncbyte.module.auth.entity.User;
import dev.syncbyte.module.media.dto.*;
import dev.syncbyte.module.media.service.MediaService;
import dev.syncbyte.security.annotation.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1/media")
@RequiredArgsConstructor
@Tag(name = "Media", description = "Chunked video upload via MinIO S3 multipart")
public class MediaController {

    private final MediaService mediaService;

    // ------------------------------------------------------------------
    // Legacy single-presign (kept for backwards compatibility)
    // ------------------------------------------------------------------

    @PostMapping("/presign")
    @Operation(
            summary = "Get a presigned URL to upload a lesson video (single-part)",
            description = "For small files only. Prefer the multipart endpoints for videos > 10 MB.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    public ResponseEntity<PresignResponse> presign(
            @Valid @RequestBody PresignRequest request,
            @AuthenticatedUser User user
    ) {
        return ResponseEntity.ok(mediaService.presignVideoUpload(request, user));
    }

    // ------------------------------------------------------------------
    // Multipart upload
    // ------------------------------------------------------------------

    @PostMapping("/multipart/initiate")
    @Operation(
            summary = "Initiate a multipart video upload",
            description = "Creates a MinIO multipart upload session. Returns uploadId, objectKey, partSize, and totalParts. " +
                    "The file is split into 10 MB chunks on the client side.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    public ResponseEntity<StartMultipartResponse> initiateMultipart(
            @Valid @RequestBody StartMultipartRequest request,
            @AuthenticatedUser User user
    ) {
        return ResponseEntity.ok(mediaService.initiateMultipartUpload(request, user));
    }

    @PostMapping("/multipart/presign-parts")
    @Operation(
            summary = "Get presigned URLs for upload parts",
            description = "Returns a presigned PUT URL per part number. The client uploads each chunk directly to MinIO " +
                    "using the returned URL, then calls /chunk-ack with the resulting ETag.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    public ResponseEntity<PresignPartsResponse> presignParts(
            @Valid @RequestBody PresignPartsRequest request,
            @AuthenticatedUser User user
    ) {
        return ResponseEntity.ok(mediaService.presignParts(request, user));
    }

    @PostMapping("/multipart/chunk-ack")
    @Operation(
            summary = "Acknowledge a successfully uploaded chunk",
            description = "Saves the ETag returned by MinIO for the uploaded part. Must be called after each successful " +
                    "chunk PUT. Returns the current upload progress.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    public ResponseEntity<ChunkAckResponse> ackChunk(
            @Valid @RequestBody ChunkAckRequest request,
            @AuthenticatedUser User user
    ) {
        return ResponseEntity.ok(mediaService.ackChunk(request, user));
    }

    @PostMapping("/multipart/complete")
    @Operation(
            summary = "Complete the multipart upload",
            description = "Instructs MinIO to assemble all uploaded parts into the final video object. " +
                    "All chunks must be acknowledged before calling this endpoint. " +
                    "On success, the lesson's videoStatus is set to UPLOADED and transcoding is triggered.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    public ResponseEntity<CompleteMultipartResponse> completeMultipart(
            @Valid @RequestBody CompleteMultipartRequest request,
            @AuthenticatedUser User user
    ) {
        return ResponseEntity.ok(mediaService.completeMultipartUpload(request, user));
    }

    @GetMapping("/multipart/{uploadId}")
    @Operation(
            summary = "Get upload session status for resume",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    public ResponseEntity<UploadResumeResponse> getUploadStatus(
            @PathVariable String uploadId,
            @AuthenticatedUser User user
    ) {
        return ResponseEntity.ok(mediaService.getUploadStatus(uploadId, user));
    }

    @DeleteMapping("/multipart/{uploadId}")
    @Operation(
            summary = "Abort a multipart upload",
            description = "Aborts the MinIO multipart upload and cleans up all chunk records. " +
                    "Call this if the upload fails or is cancelled.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    public ResponseEntity<Void> abortMultipart(
            @PathVariable String uploadId,
            @AuthenticatedUser User user
    ) {
        mediaService.abortMultipartUpload(uploadId, user);
        return ResponseEntity.noContent().build();
    }
}
