package com.skillswap.server.config;

import com.skillswap.server.domain.entity.User;
import com.skillswap.server.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
                // Seed only if empty to preserve data across restarts
                if (userRepository.count() > 0) {
                        log.info("Users already present. Skipping seeding.");
                        return;
                }

                log.info("Initializing test users...");

        // Create test student
        User student = User.builder()
                .name("Test Student")
                .email("student@test.com")
                .password(passwordEncoder.encode("password123"))
                .role(User.UserRole.STUDENT)
                .reputation(0)
                .academicBackground("BSc Computer Science")
                .skills(new java.util.HashSet<>(java.util.Arrays.asList("dsa","java","oop")))
                .strengths(new java.util.HashSet<>(java.util.Arrays.asList("algorithms","data-structures")))
                .build();
        userRepository.save(student);
        log.info("Created test student: student@test.com / password123");

        // Create test mentor
        User mentor = User.builder()
                .name("Test Mentor")
                .email("mentor@test.com")
                .password(passwordEncoder.encode("password123"))
                .role(User.UserRole.MENTOR)
                .reputation(0)
                .academicBackground("MSc Software Engineering")
                .skills(new java.util.HashSet<>(java.util.Arrays.asList("system-design","java","spring")))
                .strengths(new java.util.HashSet<>(java.util.Arrays.asList("design-patterns","code-review")))
                .build();
        userRepository.save(mentor);
        log.info("Created test mentor: mentor@test.com / password123");

        // Create admin user
        User admin = User.builder()
                .name("Admin User")
                .email("admin@skillswap.com")
                .password(passwordEncoder.encode("admin123"))
                .role(User.UserRole.ADMIN)
                .reputation(0)
                .academicBackground("Platform Admin")
                .build();
        userRepository.save(admin);
        log.info("Created admin user: admin@skillswap.com / admin123");

        log.info("Test users initialized successfully!");
        log.info("====================================");
        log.info("Test Credentials:");
        log.info("Student: student@test.com / password123");
        log.info("Mentor:  mentor@test.com / password123");
        log.info("Admin:   admin@skillswap.com / admin123");
        log.info("====================================");
    }
}
