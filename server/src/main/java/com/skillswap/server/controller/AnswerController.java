package com.skillswap.server.controller;

import com.skillswap.server.dto.AnswerDTO;
import com.skillswap.server.service.AnswerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/answers")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AnswerController {

    private final AnswerService answerService;
    @Value("${file.upload.dir:./uploads}")
    private String uploadDir;

    @PostMapping
    public ResponseEntity<AnswerDTO> createAnswer(@RequestBody AnswerDTO answerDTO,
                                                  @RequestParam Long userId) {
        return ResponseEntity.ok(answerService.createAnswer(answerDTO, userId));
    }

    @GetMapping
    public ResponseEntity<List<AnswerDTO>> getAnswers(@RequestParam Long doubtId) {
        return ResponseEntity.ok(answerService.getAnswersByDoubtId(doubtId));
    }

    @PutMapping("/{id}/upvote")
    public ResponseEntity<AnswerDTO> upvote(@PathVariable Long id) {
        return ResponseEntity.ok(answerService.upvoteAnswer(id));
    }

    @PutMapping("/{id}/useful")
    public ResponseEntity<AnswerDTO> markUseful(@PathVariable Long id) {
        return ResponseEntity.ok(answerService.markUseful(id));
    }

    @PutMapping("/{id}/not-useful")
    public ResponseEntity<AnswerDTO> markNotUseful(@PathVariable Long id) {
        return ResponseEntity.ok(answerService.markNotUseful(id));
    }

    @PutMapping("/{id}/report")
    public ResponseEntity<AnswerDTO> reportAnswer(@PathVariable Long id,
                                                  @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(answerService.reportAnswer(id, reason));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AnswerDTO> update(@PathVariable Long id, @RequestBody AnswerDTO answerDTO) {
        return ResponseEntity.ok(answerService.updateAnswer(id, answerDTO));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        answerService.deleteAnswer(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/upload")
    public ResponseEntity<AnswerDTO> uploadVideoAnswer(@RequestParam Long doubtId,
                                                       @RequestParam Long userId,
                                                       @RequestParam(required = false) String body,
                                                       @RequestParam("file") MultipartFile file) throws java.io.IOException {
        java.nio.file.Path base = java.nio.file.Paths.get(uploadDir, "videos");
        java.nio.file.Files.createDirectories(base);

        String original = StringUtils.cleanPath(file.getOriginalFilename());
        String ext = "";
        int idx = original.lastIndexOf('.');
        if (idx != -1) ext = original.substring(idx);
        String filename = java.util.UUID.randomUUID().toString() + ext;

        java.nio.file.Path target = base.resolve(filename);
        java.nio.file.Files.copy(file.getInputStream(), target, java.nio.file.StandardCopyOption.REPLACE_EXISTING);

        String publicUrl = "/uploads/videos/" + filename;
        AnswerDTO dto = AnswerDTO.builder()
                .doubtId(doubtId)
                .body(body)
                .videoUrl(publicUrl)
                .build();
        return ResponseEntity.ok(answerService.createAnswer(dto, userId));
    }
}
