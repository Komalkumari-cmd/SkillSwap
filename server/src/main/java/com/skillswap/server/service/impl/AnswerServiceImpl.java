package com.skillswap.server.service.impl;

import com.skillswap.server.domain.entity.Answer;
import com.skillswap.server.domain.entity.Doubt;
import com.skillswap.server.domain.entity.User;
import com.skillswap.server.domain.repository.AnswerRepository;
import com.skillswap.server.domain.repository.DoubtRepository;
import com.skillswap.server.domain.repository.UserRepository;
import com.skillswap.server.dto.AnswerDTO;
import com.skillswap.server.service.AnswerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnswerServiceImpl implements AnswerService {

    private final AnswerRepository answerRepository;
    private final DoubtRepository doubtRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public AnswerDTO createAnswer(AnswerDTO answerDTO, Long userId) {
        Doubt doubt = doubtRepository.findById(answerDTO.getDoubtId())
            .orElseThrow(() -> new RuntimeException("Doubt not found"));
        User author = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        Answer answer = Answer.builder()
            .doubt(doubt)
            .author(author)
            .body(answerDTO.getBody())
            .videoUrl(answerDTO.getVideoUrl())
            .upvotes(0)
            .usefulVotes(0)
            .notUsefulVotes(0)
            .status(Answer.AnswerStatus.PUBLISHED)
            .build();

        return toDTO(answerRepository.save(answer));
    }

    @Override
    public AnswerDTO getAnswerById(Long id) {
        Answer answer = answerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Answer not found"));
        return toDTO(answer);
    }

    @Override
    public List<AnswerDTO> getAnswersByDoubtId(Long doubtId) {
        return answerRepository.findByDoubtId(doubtId).stream()
            .sorted((a, b) -> {
                int scoreA = (a.getUsefulVotes() == null ? 0 : a.getUsefulVotes()) - (a.getNotUsefulVotes() == null ? 0 : a.getNotUsefulVotes());
                int scoreB = (b.getUsefulVotes() == null ? 0 : b.getUsefulVotes()) - (b.getNotUsefulVotes() == null ? 0 : b.getNotUsefulVotes());
                return Integer.compare(scoreB, scoreA);
            })
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AnswerDTO upvoteAnswer(Long id) {
        Answer answer = answerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Answer not found"));
        answer.setUpvotes(answer.getUpvotes() + 1);
        return toDTO(answerRepository.save(answer));
    }

    @Override
    @Transactional
    public AnswerDTO markUseful(Long id) {
        Answer answer = answerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Answer not found"));
        answer.setUsefulVotes((answer.getUsefulVotes() == null ? 0 : answer.getUsefulVotes()) + 1);
        return toDTO(answerRepository.save(answer));
    }

    @Override
    @Transactional
    public AnswerDTO markNotUseful(Long id) {
        Answer answer = answerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Answer not found"));
        answer.setNotUsefulVotes((answer.getNotUsefulVotes() == null ? 0 : answer.getNotUsefulVotes()) + 1);
        return toDTO(answerRepository.save(answer));
    }

    @Override
    @Transactional
    public AnswerDTO reportAnswer(Long id, String reason) {
        Answer answer = answerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Answer not found"));
        answer.setReportCount((answer.getReportCount() == null ? 0 : answer.getReportCount()) + 1);
        answer.setReported(true);
        if (reason != null && !reason.isBlank()) {
            answer.setReportReason(reason);
        }
        return toDTO(answerRepository.save(answer));
    }

    @Override
    @Transactional
    public AnswerDTO updateAnswer(Long id, AnswerDTO answerDTO) {
        Answer answer = answerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Answer not found"));
        if (answerDTO.getBody() != null) {
            answer.setBody(answerDTO.getBody());
        }
        if (answerDTO.getVideoUrl() != null) {
            answer.setVideoUrl(answerDTO.getVideoUrl());
        }
        return toDTO(answerRepository.save(answer));
    }

    @Override
    @Transactional
    public void deleteAnswer(Long id) {
        answerRepository.deleteById(id);
    }

    private AnswerDTO toDTO(Answer answer) {
        return AnswerDTO.builder()
            .id(answer.getId())
            .doubtId(answer.getDoubt().getId())
            .authorId(answer.getAuthor().getId())
            .authorName(answer.getAuthor().getName())
            .body(answer.getBody())
            .videoUrl(answer.getVideoUrl())
            .upvotes(answer.getUpvotes())
            .usefulVotes(answer.getUsefulVotes())
            .notUsefulVotes(answer.getNotUsefulVotes())
            .reportCount(answer.getReportCount())
            .reported(answer.getReported())
            .reportReason(answer.getReportReason())
            .status(answer.getStatus().name())
            .createdAt(answer.getCreatedAt())
            .updatedAt(answer.getUpdatedAt())
            .build();
    }
}
