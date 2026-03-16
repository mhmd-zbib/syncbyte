package dev.syncbyte.module.media.service;

import dev.syncbyte.config.StorageProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.FileSystemResource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.nio.file.attribute.BasicFileAttributes;
import java.util.Comparator;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Stream;

/**
 * Manages Tier 1 (hot) storage — a local SSD directory that holds HLS segments
 * for recently-watched videos.
 *
 * <p>Layout:
 * <pre>
 *   {hotPath}/{lessonId}/master.m3u8
 *   {hotPath}/{lessonId}/audio/index.m3u8
 *   {hotPath}/{lessonId}/audio/seg_000.ts
 *   {hotPath}/{lessonId}/360p/index.m3u8
 *   {hotPath}/{lessonId}/360p/seg_000.ts
 *   ...
 * </pre>
 *
 * <p>This service is purely a local filesystem abstraction — all MinIO interactions
 * live in {@link PromotionService} and {@link TranscodeService}.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class HotStorageService {

    private final StorageProperties storageProperties;

    // -----------------------------------------------------------------------
    // Write operations (called during transcoding and promotion)
    // -----------------------------------------------------------------------

    /**
     * Copies all files from {@code sourceDir} into {@code {hotRoot}/{lessonId}/{subDir}/}.
     * Called after each quality rendition completes so hot content is available progressively.
     */
    public void writeDirectory(UUID lessonId, Path sourceDir, String subDir) throws IOException {
        Path target = hotRoot(lessonId).resolve(subDir);
        Files.createDirectories(target);

        try (Stream<Path> stream = Files.walk(sourceDir)) {
            for (Path file : stream.filter(Files::isRegularFile).toList()) {
                Path dest = target.resolve(sourceDir.relativize(file));
                Files.createDirectories(dest.getParent());
                Files.copy(file, dest, StandardCopyOption.REPLACE_EXISTING);
            }
        }
    }

    /** Writes raw bytes to {@code {hotRoot}/{lessonId}/{filename}}. */
    public void writeFile(UUID lessonId, String filename, byte[] content) throws IOException {
        Path target = hotRoot(lessonId).resolve(filename);
        Files.createDirectories(target.getParent());
        Files.write(target, content, StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING);
    }

    /** Writes a file from an InputStream (used during promotion). */
    public void writeStream(UUID lessonId, String relPath, InputStream data, long size) throws IOException {
        Path target = hotRoot(lessonId).resolve(relPath);
        Files.createDirectories(target.getParent());
        Files.copy(data, target, StandardCopyOption.REPLACE_EXISTING);
    }

    // -----------------------------------------------------------------------
    // Read operations (called by StreamController)
    // -----------------------------------------------------------------------

    /** Returns whether {@code {hotRoot}/{lessonId}/{parts}} exists as a regular file. */
    public boolean exists(UUID lessonId, String... parts) {
        return Files.isRegularFile(resolve(lessonId, parts));
    }

    /** Reads all bytes from hot storage. Returns empty if the file is absent. */
    public Optional<byte[]> readBytes(UUID lessonId, String... parts) {
        Path path = resolve(lessonId, parts);
        if (!Files.isRegularFile(path)) return Optional.empty();
        try {
            return Optional.of(Files.readAllBytes(path));
        } catch (IOException e) {
            log.warn("Failed to read hot file {}: {}", path, e.getMessage());
            return Optional.empty();
        }
    }

    /**
     * Returns a {@link FileSystemResource} for efficient streaming of large TS segments.
     * The caller must not close the resource — Spring MVC handles lifecycle.
     */
    public Optional<FileSystemResource> getResource(UUID lessonId, String... parts) {
        Path path = resolve(lessonId, parts);
        if (!Files.isRegularFile(path)) return Optional.empty();
        return Optional.of(new FileSystemResource(path));
    }

    // -----------------------------------------------------------------------
    // Delete / demotion
    // -----------------------------------------------------------------------

    /**
     * Deletes all hot content for a lesson.
     *
     * @return total bytes freed from disk.
     */
    public long delete(UUID lessonId) {
        Path dir = hotRoot(lessonId);
        if (!Files.exists(dir)) return 0;

        AtomicLong freed = new AtomicLong(0);
        try (Stream<Path> paths = Files.walk(dir)) {
            paths.sorted(Comparator.reverseOrder()).forEach(p -> {
                try {
                    if (Files.isRegularFile(p)) freed.addAndGet(Files.size(p));
                    Files.delete(p);
                } catch (IOException e) {
                    log.warn("Cannot delete hot file {}: {}", p, e.getMessage());
                }
            });
        } catch (IOException e) {
            log.warn("Cannot walk hot dir for lesson {}: {}", lessonId, e.getMessage());
        }
        return freed.get();
    }

    // -----------------------------------------------------------------------
    // Disk metrics
    // -----------------------------------------------------------------------

    /** Returns the total byte size of all hot files for a given lesson. */
    public long measureSize(UUID lessonId) {
        Path dir = hotRoot(lessonId);
        if (!Files.exists(dir)) return 0;
        try (Stream<Path> paths = Files.walk(dir)) {
            return paths.filter(Files::isRegularFile)
                    .mapToLong(p -> {
                        try { return Files.size(p); } catch (IOException e) { return 0; }
                    })
                    .sum();
        } catch (IOException e) {
            log.warn("Cannot measure hot dir for lesson {}: {}", lessonId, e.getMessage());
            return 0;
        }
    }

    /**
     * Returns current disk usage percentage of the filesystem hosting {@code hotPath}.
     * Returns 0 if the path cannot be stat'd (e.g. path does not exist yet).
     */
    public int getDiskUsagePct() {
        try {
            Path root = Paths.get(storageProperties.getHotPath());
            Files.createDirectories(root);
            FileStore store = Files.getFileStore(root);
            long total = store.getTotalSpace();
            if (total == 0) return 0;
            return (int) (((total - store.getUsableSpace()) * 100L) / total);
        } catch (IOException e) {
            log.warn("Cannot read disk stats: {}", e.getMessage());
            return 0;
        }
    }

    // -----------------------------------------------------------------------
    // Helpers
    // -----------------------------------------------------------------------

    public Path hotRoot(UUID lessonId) {
        return Paths.get(storageProperties.getHotPath()).resolve(lessonId.toString());
    }

    private Path resolve(UUID lessonId, String... parts) {
        Path path = hotRoot(lessonId);
        for (String part : parts) path = path.resolve(part);
        return path;
    }
}
