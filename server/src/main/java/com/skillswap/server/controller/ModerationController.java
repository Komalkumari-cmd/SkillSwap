package com.skillswap.server.controller;

import com.skillswap.server.domain.entity.Answer;
import com.skillswap.server.domain.entity.Doubt;
import com.skillswap.server.domain.entity.User;
import com.skillswap.server.domain.repository.AnswerRepository;
import com.skillswap.server.domain.repository.DoubtRepository;
import com.skillswap.server.domain.repository.UserRepository;
import com.skillswap.server.dto.AnswerDTO;
import com.skillswap.server.dto.DoubtDTO;
import com.skillswap.server.dto.UserDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ModerationController {

    private final DoubtRepository doubtRepository;
    private final AnswerRepository answerRepository;
    private final UserRepository userRepository;

    @GetMapping("/reports/doubts")
    public ResponseEntity<List<DoubtDTO>> reportedDoubts() {
        return ResponseEntity.ok(doubtRepository.findByReportedTrue().stream().map(this::toDoubtDTO).collect(Collectors.toList()));
    }

    @GetMapping("/reports/answers")
    public ResponseEntity<List<AnswerDTO>> reportedAnswers() {
        return ResponseEntity.ok(answerRepository.findByReportedTrue().stream().map(this::toAnswerDTO).collect(Collectors.toList()));
    }

    @PutMapping("/reports/doubts/{id}/clear")
    public ResponseEntity<DoubtDTO> clearDoubtReport(@PathVariable Long id) {
        Doubt doubt = doubtRepository.findById(id).orElseThrow(() -> new RuntimeException("Doubt not found"));
        doubt.setReported(false);
        doubt.setReportCount(0);
        doubt.setReportReason(null);
        return ResponseEntity.ok(toDoubtDTO(doubtRepository.save(doubt)));
    }

    @PutMapping("/reports/answers/{id}/clear")
    public ResponseEntity<AnswerDTO> clearAnswerReport(@PathVariable Long id) {
        Answer answer = answerRepository.findById(id).orElseThrow(() -> new RuntimeException("Answer not found"));
        answer.setReported(false);
        answer.setReportCount(0);
        answer.setReportReason(null);
        return ResponseEntity.ok(toAnswerDTO(answerRepository.save(answer)));
    }

    @DeleteMapping("/doubts/{id}")
    public ResponseEntity<Void> deleteDoubt(@PathVariable Long id) {
        doubtRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/answers/{id}")
    public ResponseEntity<Void> deleteAnswer(@PathVariable Long id) {
        answerRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> listUsers(@RequestParam(required = false) String q) {
        List<User> users;
        if (q != null && !q.isBlank()) {
            users = userRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(q, q);
        } else {
            users = userRepository.findAll();
        }
        return ResponseEntity.ok(users.stream().map(this::toUserDTO).collect(Collectors.toList()));
    }

    @PutMapping("/users/{id}/active")
    public ResponseEntity<UserDTO> setUserActive(@PathVariable Long id, @RequestParam boolean active) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setActive(active);
        return ResponseEntity.ok(toUserDTO(userRepository.save(user)));
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<UserDTO> setUserRole(@PathVariable Long id, @RequestParam String role) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole(User.UserRole.valueOf(role));
        return ResponseEntity.ok(toUserDTO(userRepository.save(user)));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private DoubtDTO toDoubtDTO(Doubt d) {
        return DoubtDTO.builder()
            .id(d.getId())
            .title(d.getTitle())
            .body(d.getBody())
            .course(d.getCourse())
            .category(d.getCategory())
            .tags(d.getTags())
            .status(d.getStatus().name())
            .createdById(d.getCreatedBy().getId())
            .createdByName(d.getCreatedBy().getName())
            .upvotes(d.getUpvotes())
            .reportCount(d.getReportCount())
            .reported(d.getReported())
            .reportReason(d.getReportReason())
            .createdAt(d.getCreatedAt())
            .updatedAt(d.getUpdatedAt())
            .build();
    }

    private AnswerDTO toAnswerDTO(Answer a) {
        return AnswerDTO.builder()
            .id(a.getId())
            .doubtId(a.getDoubt().getId())
            .authorId(a.getAuthor().getId())
            .authorName(a.getAuthor().getName())
            .body(a.getBody())
            .videoUrl(a.getVideoUrl())
            .upvotes(a.getUpvotes())
            .usefulVotes(a.getUsefulVotes())
            .notUsefulVotes(a.getNotUsefulVotes())
            .reportCount(a.getReportCount())
            .reported(a.getReported())
            .reportReason(a.getReportReason())
            .status(a.getStatus().name())
            .createdAt(a.getCreatedAt())
            .updatedAt(a.getUpdatedAt())
            .build();
    }

    private UserDTO toUserDTO(User u) {
        return UserDTO.builder()
            .id(u.getId())
            .email(u.getEmail())
            .name(u.getName())
            .role(u.getRole().name())
            .reputation(u.getReputation())
            .active(u.getActive())
            .academicBackground(u.getAcademicBackground())
            .skills(u.getSkills())
            .strengths(u.getStrengths())
            .badges(u.getBadges())
            .build();
    }
}
