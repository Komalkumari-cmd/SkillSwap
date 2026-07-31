package com.skillswap.server.controller;

import com.skillswap.server.dto.DoubtDTO;
import com.skillswap.server.service.DoubtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doubts")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Slf4j
public class DoubtController {
    
    private final DoubtService doubtService;

    @PostMapping
    public ResponseEntity<?> createDoubt(@RequestBody DoubtDTO doubtDTO, 
                                         @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            log.info("Creating doubt: {}", doubtDTO);
            log.info("Auth header: {}", authHeader);
            
            // For now, use a default userId if not authenticated
            // TODO: Extract userId from JWT token
            Long userId = doubtDTO.getCreatedById() != null ? doubtDTO.getCreatedById() : 1L;
            
            DoubtDTO created = doubtService.createDoubt(doubtDTO, userId);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            log.error("Error creating doubt", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body("Error: " + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<DoubtDTO> getDoubt(@PathVariable Long id) {
        return ResponseEntity.ok(doubtService.getDoubtById(id));
    }

    @GetMapping
    public ResponseEntity<List<DoubtDTO>> getAllDoubts(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String course,
            @RequestParam(required = false, name = "q") String query,
            @RequestParam(required = false) Long contributionUserId) {
        if (contributionUserId != null) {
            return ResponseEntity.ok(doubtService.getContributionFeed(contributionUserId));
        }
        if (query != null && !query.isBlank()) {
            return ResponseEntity.ok(doubtService.searchDoubts(query));
        }
        if (status != null) {
            return ResponseEntity.ok(doubtService.getDoubtsByStatus(status));
        } else if (course != null) {
            return ResponseEntity.ok(doubtService.getDoubtsByCourse(course));
        }
        return ResponseEntity.ok(doubtService.getAllDoubts());
    }

    @GetMapping("/recommended")
    public ResponseEntity<List<DoubtDTO>> getRecommended(
            @RequestParam Long userId) {
        return ResponseEntity.ok(doubtService.getRecommendedForUser(userId));
    }

    @PutMapping("/{id}/upvote")
    public ResponseEntity<DoubtDTO> upvoteDoubt(@PathVariable Long id) {
        return ResponseEntity.ok(doubtService.upvoteDoubt(id));
    }

    @PutMapping("/{id}/report")
    public ResponseEntity<DoubtDTO> reportDoubt(@PathVariable Long id,
                                                @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(doubtService.reportDoubt(id, reason));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<DoubtDTO> updateStatus(@PathVariable Long id, 
                                                  @RequestParam String status) {
        return ResponseEntity.ok(doubtService.updateDoubtStatus(id, status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDoubt(@PathVariable Long id) {
        doubtService.deleteDoubt(id);
        return ResponseEntity.noContent().build();
    }
}
