"""
AI Resume Analyzer — Flask microservice
Extracts text from PDF resumes and analyzes them via the Anthropic Claude API.
"""

import os
import json
import pdfplumber
from flask import Flask, request, jsonify
from flask_cors import CORS
import anthropic

app = Flask(__name__)
CORS(app)

client = anthropic.Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))

ANALYZE_PROMPT = """You are an expert ATS resume analyzer. Analyze this resume and return ONLY a valid JSON object with exactly this structure (no markdown, no extra text):

{
  "atsScore": <number 0-100>,
  "overallScore": <number 0-100>,
  "strengths": ["<skill or strength>", ...],
  "missingSkills": ["<skill>", ...],
  "suggestions": [
    {"text": "<actionable suggestion>", "category": "<Content|Formatting|Keywords|Projects|Impact>"}
  ],
  "jobRoles": [
    {"role": "<job title>", "match": <number 0-100>},
    {"role": "<job title>", "match": <number 0-100>},
    {"role": "<job title>", "match": <number 0-100>}
  ],
  "sectionsFound": {
    "education": <true|false>,
    "experience": <true|false>,
    "projects": <true|false>,
    "skills": <true|false>,
    "certifications": <true|false>,
    "summary": <true|false>
  },
  "summary": "<2-sentence overall assessment>"
}

Rules:
- Return ONLY JSON, no markdown fences
- strengths: up to 6 items found in the resume
- missingSkills: 4-8 important missing skills
- suggestions: exactly 5 items
- jobRoles: exactly 3 items sorted by match descending
- atsScore measures ATS-friendliness (formatting, keywords, structure)
- overallScore measures overall resume quality

Resume content:
"""


def extract_text(file) -> str:
    """Extract text from a PDF file object."""
    text = ""
    try:
        with pdfplumber.open(file) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        app.logger.error(f"PDF extraction error: {e}")
    return text.strip()


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/analyze", methods=["POST"])
def analyze():
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({"error": "Empty filename"}), 400

    # Extract text
    resume_text = extract_text(file)

    if not resume_text:
        return jsonify({"error": "Could not extract text from PDF"}), 400

    # Truncate to ~6000 chars to stay within token limits
    truncated = resume_text[:6000]

    try:
        message = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1024,
            messages=[
                {
                    "role": "user",
                    "content": ANALYZE_PROMPT + truncated
                }
            ]
        )

        raw = message.content[0].text.strip()
        # Strip markdown fences if model adds them
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        raw = raw.strip()

        result = json.loads(raw)
        return jsonify(result)

    except json.JSONDecodeError as e:
        app.logger.error(f"JSON parse error: {e}")
        return jsonify({"error": "Failed to parse AI response"}), 500
    except Exception as e:
        app.logger.error(f"Claude API error: {e}")
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
