package com.resumeai.dto;

import lombok.Data;

// ── Auth DTOs ──────────────────────────────────────────────────────────────

@Data
class RegisterRequest {
    private String name;
    private String email;
    private String password;
}

@Data
class LoginRequest {
    private String email;
    private String password;
}

@Data
class AuthResponse {
    private String token;
    private String name;
    private String email;

    public AuthResponse(String token, String name, String email) {
        this.token = token;
        this.name = name;
        this.email = email;
    }
}

// ── Resume DTOs ────────────────────────────────────────────────────────────

@Data
class ResumeResponse {
    private Long id;
    private String fileName;
    private Integer score;
    private Integer atsScore;
    private String uploadedAt;
}

@Data
class AnalysisResponse {
    private Integer overallScore;
    private Integer atsScore;
    private String strengths;
    private String missingSkills;
    private String suggestions;
    private String jobRoles;
    private String summary;
}
