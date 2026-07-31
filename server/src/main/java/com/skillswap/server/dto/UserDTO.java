package com.skillswap.server.dto;

import lombok.*;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDTO {
    private Long id;
    private String email;
    private String password;
    private String name;
    private String role;
    private Integer reputation;
    private Boolean active;
    private Set<String> badges;
    private String academicBackground;
    private Set<String> skills;
    private Set<String> strengths;
}
