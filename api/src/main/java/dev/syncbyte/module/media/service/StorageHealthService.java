package dev.syncbyte.module.media.service;

import org.springframework.stereotype.Service;

import java.util.concurrent.atomic.AtomicBoolean;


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
