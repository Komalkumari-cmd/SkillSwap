package com.skillswap.server.service;

import com.skillswap.server.dto.DoubtDTO;
import java.util.List;

public interface DoubtService {
    DoubtDTO createDoubt(DoubtDTO doubtDTO, Long userId);
    DoubtDTO getDoubtById(Long id);
    List<DoubtDTO> getAllDoubts();
    List<DoubtDTO> getDoubtsByStatus(String status);
    List<DoubtDTO> getDoubtsByCourse(String course);
    List<DoubtDTO> searchDoubts(String query);
    List<DoubtDTO> getRecommendedForUser(Long userId);
    List<DoubtDTO> getContributionFeed(Long userId);
    DoubtDTO upvoteDoubt(Long id);
    DoubtDTO reportDoubt(Long id, String reason);
    DoubtDTO updateDoubtStatus(Long id, String status);
    void deleteDoubt(Long id);
}
