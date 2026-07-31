package com.skillswap.server.domain.repository;

import com.skillswap.server.domain.entity.Doubt;
import com.skillswap.server.domain.entity.Doubt.DoubtStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DoubtRepository extends JpaRepository<Doubt, Long> {
    List<Doubt> findByStatus(DoubtStatus status);
    List<Doubt> findByCourse(String course);
    List<Doubt> findByCreatedById(Long userId);
    List<Doubt> findByReportedTrue();

    @Query("SELECT d FROM Doubt d WHERE LOWER(d.title) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(d.body) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(d.course) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Doubt> search(String query);
}
