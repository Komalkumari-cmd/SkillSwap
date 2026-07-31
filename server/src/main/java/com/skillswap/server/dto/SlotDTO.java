package com.skillswap.server.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SlotDTO {
    private Long id;
    private Long mentorId;
    private String mentorName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String venue;
    private String status;
    private LocalDateTime createdAt;
}
