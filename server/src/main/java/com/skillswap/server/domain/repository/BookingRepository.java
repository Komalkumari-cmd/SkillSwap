package com.skillswap.server.domain.repository;

import com.skillswap.server.domain.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByStudentId(Long studentId);
    List<Booking> findBySlotId(Long slotId);
    Optional<Booking> findBySlotIdAndStudentId(Long slotId, Long studentId);
}
