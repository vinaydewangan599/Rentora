package com.rentora.config;

import com.rentora.model.Role;
import com.rentora.model.User;
import com.rentora.repository.RoleRepository;
import com.rentora.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class AdminSeeder implements ApplicationRunner {

    private final UserRepository  userRepository;
    private final RoleRepository  roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Value("${app.admin.name}")
    private String adminName;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedAdmin();
        // NOTE: Categories are seeded directly by the V4 Flyway migration
        // (V4__create_listing_tables.sql) — no category seeding needed here.
        // This keeps category IDs stable and predictable across environments.
    }

    private void seedAdmin() {
        if (userRepository.existsByEmail(adminEmail)) {
            log.info("Admin user already exists — skipping seed.");
            return;
        }

        Role adminRole = roleRepository.findByName(Role.RoleName.ADMIN.name())
                .orElseThrow(() -> new IllegalStateException(
                        "ADMIN role not found. Did Flyway migration run?"));

        User admin = User.builder()
                .fullName(adminName)
                .email(adminEmail)
                .password(passwordEncoder.encode(adminPassword))
                .role(adminRole)
                .enabled(true)
                .build();

        userRepository.save(admin);
        log.info("✅  Admin user created: {}", adminEmail);
    }
}