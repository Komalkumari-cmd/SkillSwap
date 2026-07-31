package com.skillswap.server.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DoubtDTO {
    private Long id;
    private String title;
    private String body;
    private String course;
    private String category;
    private Set<String> tags;
    private String status;
    private Long createdById;
    private String createdByName;
    private Integer upvotes;
    private Integer reportCount;
    private Boolean reported;
    private String reportReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
