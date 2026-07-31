package com.skillswap.server.service;

import com.skillswap.server.dto.SlotDTO;
import java.util.List;

public interface SlotService {
    SlotDTO createSlot(SlotDTO slotDTO, Long mentorId);
    SlotDTO getSlotById(Long id);
    List<SlotDTO> getAllAvailableSlots();
    List<SlotDTO> getSlotsByMentor(Long mentorId);
    SlotDTO updateSlotStatus(Long id, String status);
    void deleteSlot(Long id);
}
