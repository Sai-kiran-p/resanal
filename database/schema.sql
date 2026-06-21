-- AI Resume Analyzer Database Schema
-- Run this on Railway MySQL or any MySQL 8+ instance

CREATE DATABASE IF NOT EXISTS resume_analyzer;
USE resume_analyzer;

CREATE TABLE users (
    id         BIGINT PRIMARY KEY AUTO_INCREMENT,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(100) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE resumes (
    id          BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id     BIGINT NOT NULL,
    file_name   VARCHAR(255),
    score       INT,
    ats_score   INT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE analysis (
    id             BIGINT PRIMARY KEY AUTO_INCREMENT,
    resume_id      BIGINT NOT NULL,
    strengths      TEXT,
    weaknesses     TEXT,
    missing_skills TEXT,
    suggestions    TEXT,
    job_roles      TEXT,
    summary        TEXT,
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX idx_resumes_user_id ON resumes(user_id);
CREATE INDEX idx_analysis_resume_id ON analysis(resume_id);
