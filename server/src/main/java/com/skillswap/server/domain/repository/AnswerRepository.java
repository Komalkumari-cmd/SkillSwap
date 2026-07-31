package com.skillswap.server.domain.repository;

import com.skillswap.server.domain.entity.Answer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AnswerRepository extends JpaRepository<Answer, Long> {
    List<Answer> findByDoubtId(Long doubtId);
    List<Answer> findByAuthorId(Long authorId);
    List<Answer> findByReportedTrue();
}
