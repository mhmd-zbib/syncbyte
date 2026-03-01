package dev.syncbyte;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class SyncbyteApplication {

    public static void main(String[] args) {
        SpringApplication.run(SyncbyteApplication.class, args);
    }

}
