package dev.syncbyte.module.media.service;

import org.springframework.stereotype.Service;

import java.util.concurrent.atomic.AtomicBoolean;

/**
 * In-process flag that gates new video uploads when hot-disk usage hits the
 * critical threshold.  Set by {@link DiskMonitorJob}; checked by
 * {@link dev.syncbyte.module.media.service.MediaService}.
 */
@Service
public class StorageHealthService {

    private final AtomicBoolean uploadsEnabled = new AtomicBoolean(true);

    public boolean isUploadsEnabled() {
        return uploadsEnabled.get();
    }

    public void setUploadsEnabled(boolean enabled) {
        uploadsEnabled.set(enabled);
    }
}
