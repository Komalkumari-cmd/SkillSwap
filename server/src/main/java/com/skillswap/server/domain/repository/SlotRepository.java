package com.skillswap.server.domain.repository;

import com.skillswap.server.domain.entity.Slot;
import com.skillswap.server.domain.entity.Slot.SlotStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SlotRepository extends JpaRepository<Slot, Long> {
    List<Slot> findByMentorId(Long mentorId);
    List<Slot> findByStatus(SlotStatus status);
    
    @Query("SELECT s FROM Slot s WHERE s.mentor.id = :mentorId " +
           "AND s.startTime < :endTime AND s.endTime > :startTime")
    List<Slot> findOverlappingSlots(Long mentorId, LocalDateTime startTime, LocalDateTime endTime);
}
