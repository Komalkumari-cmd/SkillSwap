package com.skillswap.server.controller;

import com.skillswap.server.domain.entity.AssistanceRequest;
import com.skillswap.server.domain.entity.Doubt;
import com.skillswap.server.domain.entity.User;
import com.skillswap.server.domain.repository.AssistanceRequestRepository;
import com.skillswap.server.domain.repository.DoubtRepository;
import com.skillswap.server.domain.repository.UserRepository;
import com.skillswap.server.dto.AssistanceRequestDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/assistance")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AssistanceController {

    private final AssistanceRequestRepository assistanceRequestRepository;
    private final DoubtRepository doubtRepository;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<AssistanceRequestDTO> create(@RequestBody AssistanceRequestDTO dto) {
        Doubt doubt = doubtRepository.findById(dto.getDoubtId())
            .orElseThrow(() -> new RuntimeException("Doubt not found"));
        User requester = userRepository.findById(dto.getRequesterId())
            .orElseThrow(() -> new RuntimeException("Requester not found"));

        AssistanceRequest entity = AssistanceRequest.builder()
            .doubt(doubt)
            .requester(requester)
            .message(dto.getMessage())
            .availability(dto.getAvailability())
            .status(AssistanceRequest.RequestStatus.REQUESTED)
            .build();

        return ResponseEntity.ok(toDTO(assistanceRequestRepository.save(entity)));
    }

    @GetMapping
    public ResponseEntity<List<AssistanceRequestDTO>> list(
            @RequestParam(required = false) Long doubtId,
            @RequestParam(required = false) Long requesterId,
            @RequestParam(required = false) Long helperId) {
        List<AssistanceRequest> items;
        if (doubtId != null) {
            items = assistanceRequestRepository.findByDoubtId(doubtId);
        } else if (requesterId != null) {
            items = assistanceRequestRepository.findByRequesterId(requesterId);
        } else if (helperId != null) {
            items = assistanceRequestRepository.findByHelperId(helperId);
        } else {
            items = assistanceRequestRepository.findAll();
        }
        return ResponseEntity.ok(items.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @PutMapping("/{id}/respond")
    public ResponseEntity<AssistanceRequestDTO> respond(@PathVariable Long id,
                                                        @RequestParam Long helperId,
                                                        @RequestParam String status,
                                                        @RequestParam(required = false) String helperAvailability) {
        AssistanceRequest item = assistanceRequestRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Request not found"));
        User helper = userRepository.findById(helperId)
            .orElseThrow(() -> new RuntimeException("Helper not found"));

        item.setHelper(helper);
        item.setStatus(AssistanceRequest.RequestStatus.valueOf(status));
        if (helperAvailability != null && !helperAvailability.isBlank()) {
            item.setHelperAvailability(helperAvailability);
        }
        return ResponseEntity.ok(toDTO(assistanceRequestRepository.save(item)));
    }

    private AssistanceRequestDTO toDTO(AssistanceRequest req) {
        return AssistanceRequestDTO.builder()
            .id(req.getId())
            .doubtId(req.getDoubt().getId())
            .requesterId(req.getRequester().getId())
            .requesterName(req.getRequester().getName())
            .helperId(req.getHelper() != null ? req.getHelper().getId() : null)
            .helperName(req.getHelper() != null ? req.getHelper().getName() : null)
            .message(req.getMessage())
            .availability(req.getAvailability())
            .helperAvailability(req.getHelperAvailability())
            .status(req.getStatus().name())
            .createdAt(req.getCreatedAt())
            .updatedAt(req.getUpdatedAt())
            .build();
    }
}
