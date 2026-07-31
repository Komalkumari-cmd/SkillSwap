package com.skillswap.server.dto;

import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AssistanceRequestDTO {
    private Long id;
    private Long doubtId;
    private Long requesterId;
    private String requesterName;
    private Long helperId;
    private String helperName;
    private String message;
    private String availability;
    private String helperAvailability;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
