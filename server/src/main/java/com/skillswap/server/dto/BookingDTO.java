package com.skillswap.server.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingDTO {
    private Long id;
    private Long slotId;
    private Long studentId;
    private String studentName;
    private String status;
    private String notes;
    private LocalDateTime createdAt;
    private SlotDTO slot;
}
