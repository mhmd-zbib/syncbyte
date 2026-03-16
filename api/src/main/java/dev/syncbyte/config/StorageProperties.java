package dev.syncbyte.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "storage")
@Getter
@Setter
public class StorageProperties {

    /** Root directory for hot (SSD) HLS storage. Override to /opt/syncbyte/hot in production. */
    private String hotPath = "./data/hot";

    /** Videos not accessed for this many days are candidates for demotion to cold. */
    private int demotionDays = 30;

    /** Disk usage % above which demotion kicks in automatically. */
    private int diskWarningPct = 75;

    /** Disk usage % above which uploads are paused and aggressive demotion starts. */
    private int diskCriticalPct = 90;
}
