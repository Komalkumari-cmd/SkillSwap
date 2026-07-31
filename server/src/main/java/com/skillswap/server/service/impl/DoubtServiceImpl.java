package com.skillswap.server.service.impl;

import com.skillswap.server.domain.entity.Doubt;
import com.skillswap.server.domain.entity.User;
import com.skillswap.server.domain.repository.DoubtRepository;
import com.skillswap.server.domain.repository.UserRepository;
import com.skillswap.server.dto.DoubtDTO;
import com.skillswap.server.service.DoubtService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DoubtServiceImpl implements DoubtService {
    
    private final DoubtRepository doubtRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public DoubtDTO createDoubt(DoubtDTO doubtDTO, Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        Doubt doubt = Doubt.builder()
            .title(doubtDTO.getTitle())
            .body(doubtDTO.getBody())
            .course(doubtDTO.getCourse())
            .category(doubtDTO.getCategory() != null ? doubtDTO.getCategory() : doubtDTO.getCourse())
            .tags(doubtDTO.getTags())
            // Persist legacy enum value to remain compatible with existing DB check constraints.
            .status(Doubt.DoubtStatus.OPEN)
            .createdBy(user)
            .upvotes(0)
            .build();

        Doubt saved = doubtRepository.save(doubt);
        return toDTO(saved);
    }

    @Override
    public DoubtDTO getDoubtById(Long id) {
        Doubt doubt = doubtRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Doubt not found"));
        return toDTO(doubt);
    }

    @Override
    public List<DoubtDTO> getAllDoubts() {
        return doubtRepository.findAll().stream()
            .sorted((a, b) -> Integer.compare(b.getUpvotes(), a.getUpvotes()))
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<DoubtDTO> searchDoubts(String query) {
        if (query == null || query.isBlank()) {
            return getAllDoubts();
        }
        return doubtRepository.search(query).stream()
            .sorted((a, b) -> Integer.compare(b.getUpvotes(), a.getUpvotes()))
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<DoubtDTO> getRecommendedForUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        // Simple recommendation: doubts whose tags intersect user's skills or strengths
        List<Doubt> all = doubtRepository.findAll();
        java.util.Set<String> profile = new java.util.HashSet<>();
        if (user.getSkills() != null) profile.addAll(user.getSkills());
        if (user.getStrengths() != null) profile.addAll(user.getStrengths());

        return all.stream()
            .filter(d -> {
                if (d.getTags() == null || d.getTags().isEmpty()) return false;
                for (String tag : d.getTags()) {
                    if (profile.contains(tag)) return true;
                }
                String course = d.getCourse() != null ? d.getCourse().toLowerCase(Locale.ROOT) : "";
                String category = d.getCategory() != null ? d.getCategory().toLowerCase(Locale.ROOT) : "";
                for (String skill : profile) {
                    String normalized = skill.toLowerCase(Locale.ROOT);
                    if (course.contains(normalized) || category.contains(normalized)) {
                        return true;
                    }
                }
                return false;
            })
            .sorted((a, b) -> Integer.compare(b.getUpvotes(), a.getUpvotes()))
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<DoubtDTO> getContributionFeed(Long userId) {
        return getRecommendedForUser(userId).stream()
            .filter(d -> !"RESOLVED".equalsIgnoreCase(d.getStatus()) && !"CLOSED".equalsIgnoreCase(d.getStatus()))
            .collect(Collectors.toList());
    }

    @Override
    public List<DoubtDTO> getDoubtsByStatus(String status) {
        Doubt.DoubtStatus persistedStatus = toPersistedStatus(status);
        return doubtRepository.findByStatus(persistedStatus).stream()
            .sorted((a, b) -> Integer.compare(b.getUpvotes(), a.getUpvotes()))
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<DoubtDTO> getDoubtsByCourse(String course) {
        return doubtRepository.findByCourse(course).stream()
            .sorted((a, b) -> Integer.compare(b.getUpvotes(), a.getUpvotes()))
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public DoubtDTO upvoteDoubt(Long id) {
        Doubt doubt = doubtRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Doubt not found"));
        doubt.setUpvotes(doubt.getUpvotes() + 1);
        return toDTO(doubtRepository.save(doubt));
    }

    @Override
    @Transactional
    public DoubtDTO reportDoubt(Long id, String reason) {
        Doubt doubt = doubtRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Doubt not found"));
        doubt.setReportCount((doubt.getReportCount() == null ? 0 : doubt.getReportCount()) + 1);
        doubt.setReported(true);
        if (reason != null && !reason.isBlank()) {
            doubt.setReportReason(reason);
        }
        return toDTO(doubtRepository.save(doubt));
    }

    @Override
    @Transactional
    public DoubtDTO updateDoubtStatus(Long id, String status) {
        Doubt doubt = doubtRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Doubt not found"));
        doubt.setStatus(toPersistedStatus(status));
        return toDTO(doubtRepository.save(doubt));
    }

    @Override
    @Transactional
    public void deleteDoubt(Long id) {
        doubtRepository.deleteById(id);
    }

    private DoubtDTO toDTO(Doubt doubt) {
        String normalizedStatus = normalizeStatus(doubt.getStatus()).name();
        return DoubtDTO.builder()
            .id(doubt.getId())
            .title(doubt.getTitle())
            .body(doubt.getBody())
            .course(doubt.getCourse())
            .category(doubt.getCategory())
            .tags(doubt.getTags())
            .status(normalizedStatus)
            .createdById(doubt.getCreatedBy().getId())
            .createdByName(doubt.getCreatedBy().getName())
            .upvotes(doubt.getUpvotes())
            .reportCount(doubt.getReportCount())
            .reported(doubt.getReported())
            .reportReason(doubt.getReportReason())
            .createdAt(doubt.getCreatedAt())
            .updatedAt(doubt.getUpdatedAt())
            .build();
    }

    private Doubt.DoubtStatus toPersistedStatus(String status) {
        String value = status.toUpperCase(Locale.ROOT);
        if ("CREATED".equals(value)) {
            return Doubt.DoubtStatus.OPEN;
        }
        if ("ACTIVE".equals(value)) {
            return Doubt.DoubtStatus.ANSWERED;
        }
        if ("OPEN".equals(value)) {
            return Doubt.DoubtStatus.OPEN;
        }
        if ("ANSWERED".equals(value)) {
            return Doubt.DoubtStatus.ANSWERED;
        }
        return Doubt.DoubtStatus.valueOf(value);
    }

    private Doubt.DoubtStatus normalizeStatus(Doubt.DoubtStatus status) {
        if (status == Doubt.DoubtStatus.OPEN) {
            return Doubt.DoubtStatus.CREATED;
        }
        if (status == Doubt.DoubtStatus.ANSWERED) {
            return Doubt.DoubtStatus.ACTIVE;
        }
        return status;
    }
}
