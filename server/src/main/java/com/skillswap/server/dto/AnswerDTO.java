package com.skillswap.server.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnswerDTO {
    private Long id;
    private Long doubtId;
    private Long authorId;
    private String authorName;
    private String body;
    private String videoUrl;
    private Integer upvotes;
    private Integer usefulVotes;
    private Integer notUsefulVotes;
    private Integer reportCount;
    private Boolean reported;
    private String reportReason;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
