package com.skillswap.server.domain.repository;

import com.skillswap.server.domain.entity.AssistanceRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AssistanceRequestRepository extends JpaRepository<AssistanceRequest, Long> {
    List<AssistanceRequest> findByDoubtId(Long doubtId);
    List<AssistanceRequest> findByRequesterId(Long requesterId);
    List<AssistanceRequest> findByHelperId(Long helperId);
}
