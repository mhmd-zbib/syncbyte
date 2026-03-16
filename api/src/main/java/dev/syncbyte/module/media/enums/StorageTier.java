package dev.syncbyte.module.media.enums;

public enum StorageTier {
    /** HLS segments live on local SSD — served directly by the application. */
    HOT,
    /** HLS segments live in object storage (MinIO) — served via presigned redirect. */
    COLD
}
