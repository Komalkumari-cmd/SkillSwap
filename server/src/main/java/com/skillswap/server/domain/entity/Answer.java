package com.skillswap.server.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "answers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Answer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doubt_id", nullable = false)
    private Doubt doubt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @Column(length = 5000)
    private String body;

    @Column(name = "video_url")
    private String videoUrl;

    @Column(name = "video_path")
    private String videoPath;

    @Builder.Default
    private Integer upvotes = 0;

    @Builder.Default
    private Integer usefulVotes = 0;

    @Builder.Default
    private Integer notUsefulVotes = 0;

    @Builder.Default
    private Integer reportCount = 0;

    @Builder.Default
    private Boolean reported = false;

    @Column(length = 1000)
    private String reportReason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private AnswerStatus status = AnswerStatus.PUBLISHED;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public enum AnswerStatus {
        DRAFT, PUBLISHED, EDITED, FLAGGED
    }
}
