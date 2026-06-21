package com.resumeai.repository;

import com.resumeai.entity.Analysis;
import com.resumeai.entity.Resume;
import com.resumeai.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}

@Repository
interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByUserIdOrderByUploadedAtDesc(Long userId);
}

@Repository
interface AnalysisRepository extends JpaRepository<Analysis, Long> {
    Optional<Analysis> findByResumeId(Long resumeId);
}
