package com.skillswap.server.service;

import com.skillswap.server.dto.AnswerDTO;
import java.util.List;

public interface AnswerService {
    AnswerDTO createAnswer(AnswerDTO answerDTO, Long userId);
    AnswerDTO getAnswerById(Long id);
    List<AnswerDTO> getAnswersByDoubtId(Long doubtId);
    AnswerDTO upvoteAnswer(Long id);
    AnswerDTO markUseful(Long id);
    AnswerDTO markNotUseful(Long id);
    AnswerDTO reportAnswer(Long id, String reason);
    AnswerDTO updateAnswer(Long id, AnswerDTO answerDTO);
    void deleteAnswer(Long id);
}
