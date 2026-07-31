package com.skillswap.server.service.impl;

import com.skillswap.server.domain.entity.User;
import com.skillswap.server.domain.repository.UserRepository;
import com.skillswap.server.dto.UserDTO;
import com.skillswap.server.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public UserDTO createUser(UserDTO userDTO) {
        if (userRepository.existsByEmail(userDTO.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = User.builder()
            .email(userDTO.getEmail())
            .password(passwordEncoder.encode(userDTO.getPassword()))
            .name(userDTO.getName())
            .role(User.UserRole.valueOf(userDTO.getRole()))
            .reputation(0)
            .active(true)
            .academicBackground(userDTO.getAcademicBackground())
            .skills(userDTO.getSkills() != null ? userDTO.getSkills() : new java.util.HashSet<>())
            .strengths(userDTO.getStrengths() != null ? userDTO.getStrengths() : new java.util.HashSet<>())
            .build();

        User saved = userRepository.save(user);
        return toDTO(saved);
    }

    @Override
    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return toDTO(user);
    }

    @Override
    public UserDTO getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return toDTO(user);
    }

    @Override
    public UserDTO updateUser(Long id, UserDTO userDTO) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));

        if (userDTO.getName() != null) {
            user.setName(userDTO.getName());
        }
        if (userDTO.getRole() != null) {
            user.setRole(User.UserRole.valueOf(userDTO.getRole()));
        }
        if (userDTO.getAcademicBackground() != null) {
            user.setAcademicBackground(userDTO.getAcademicBackground());
        }
        if (userDTO.getSkills() != null) {
            user.setSkills(userDTO.getSkills());
        }
        if (userDTO.getStrengths() != null) {
            user.setStrengths(userDTO.getStrengths());
        }
        if (userDTO.getActive() != null) {
            user.setActive(userDTO.getActive());
        }

        User updated = userRepository.save(user);
        return toDTO(updated);
    }

    @Override
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    @Override
    public boolean userExists(String email) {
        return userRepository.existsByEmail(email);
    }

    private UserDTO toDTO(User user) {
        return UserDTO.builder()
            .id(user.getId())
            .email(user.getEmail())
            .name(user.getName())
            .password(user.getPassword())
            .role(user.getRole().name())
            .reputation(user.getReputation())
            .active(user.getActive())
            .badges(user.getBadges())
            .academicBackground(user.getAcademicBackground())
            .skills(user.getSkills())
            .strengths(user.getStrengths())
            .build();
    }
}
