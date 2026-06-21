package com.resumeai.controller;

import com.resumeai.entity.Analysis;
import com.resumeai.entity.Resume;
import com.resumeai.entity.User;
import com.resumeai.repository.AnalysisRepository;
import com.resumeai.repository.ResumeRepository;
import com.resumeai.repository.UserRepository;
import com.resumeai.service.AiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/resume")
public class ResumeController {

    @Autowired private ResumeRepository resumeRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private AnalysisRepository analysisRepository;
    @Autowired private AiService aiService;

    /** Upload and analyze a resume in one step */
    @PostMapping("/upload")
    public ResponseEntity<?> uploadAndAnalyze(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserDetails userDetails) {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "No file provided"));
        }

        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        try {
            // Call Claude AI service
            Map<String, Object> aiResult = aiService.analyze(file);

            // Persist resume
            Resume resume = new Resume();
            resume.setUser(user);
            resume.setFileName(file.getOriginalFilename());
            resume.setScore((Integer) aiResult.get("overallScore"));
            resume.setAtsScore((Integer) aiResult.get("atsScore"));
            resumeRepository.save(resume);

            // Persist analysis
            Analysis analysis = new Analysis();
            analysis.setResume(resume);
            analysis.setStrengths(aiResult.getOrDefault("strengths", "").toString());
            analysis.setMissingSkills(aiResult.getOrDefault("missingSkills", "").toString());
            analysis.setSuggestions(aiResult.getOrDefault("suggestions", "").toString());
            analysis.setJobRoles(aiResult.getOrDefault("jobRoles", "").toString());
            analysis.setSummary(aiResult.getOrDefault("summary", "").toString());
            analysisRepository.save(analysis);

            aiResult.put("resumeId", resume.getId());
            return ResponseEntity.ok(aiResult);

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Analysis failed: " + e.getMessage()));
        }
    }

    /** Get all past resumes for the logged-in user */
    @GetMapping("/history")
    public ResponseEntity<?> getHistory(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        List<Resume> resumes = resumeRepository.findByUserIdOrderByUploadedAtDesc(user.getId());

        List<Map<String, Object>> result = resumes.stream().map(r -> Map.of(
            "id", r.getId(),
            "fileName", r.getFileName(),
            "score", r.getScore(),
            "atsScore", r.getAtsScore(),
            "uploadedAt", r.getUploadedAt().toString()
        )).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    /** Get full analysis for a specific resume */
    @GetMapping("/{id}/analysis")
    public ResponseEntity<?> getAnalysis(@PathVariable Long id,
                                          @AuthenticationPrincipal UserDetails userDetails) {
        Resume resume = resumeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resume not found"));

        // Make sure this resume belongs to the logged-in user
        if (!resume.getUser().getEmail().equals(userDetails.getUsername())) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }

        Analysis analysis = analysisRepository.findByResumeId(id)
                .orElseThrow(() -> new RuntimeException("Analysis not found"));

        return ResponseEntity.ok(Map.of(
            "overallScore", resume.getScore(),
            "atsScore", resume.getAtsScore(),
            "strengths", analysis.getStrengths(),
            "missingSkills", analysis.getMissingSkills(),
            "suggestions", analysis.getSuggestions(),
            "jobRoles", analysis.getJobRoles(),
            "summary", analysis.getSummary()
        ));
    }
}
