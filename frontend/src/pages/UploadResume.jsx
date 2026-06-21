import { useState, useRef, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/api";

export default function UploadResume() {
  const navigate = useNavigate();
  const fileRef  = useRef();
  const [file, setFile]     = useState(null);
  const [drag, setDrag]     = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");
  const [step, setStep]     = useState(0);

  const steps = [
    "Reading file…",
    "Extracting content…",
    "Analyzing with Claude…",
    "Scoring ATS…",
    "Saving results…",
  ];

  const handleFile = useCallback((f) => {
    if (!f) return;
    const allowed = ["application/pdf", "text/plain"];
    if (!allowed.includes(f.type) && !f.name.endsWith(".pdf") && !f.name.endsWith(".txt")) {
      setError("Only PDF or TXT files are supported."); return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setError("File must be under 5 MB."); return;
    }
    setFile(f); setError("");
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault(); setDrag(false);
    handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true); setError(""); setStep(0);

    const ticker = setInterval(() =>
      setStep((s) => Math.min(s + 1, steps.length - 1)), 1200);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post("/api/resume/upload", formData);
      clearInterval(ticker);
      navigate(`/result/${data.resumeId}`);
    } catch (err) {
      clearInterval(ticker);
      setError(err.response?.data?.error || "Upload failed. Try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <Link to="/dashboard" className="text-gray-400 hover:text-gray-600 text-sm">← Back</Link>
          <span className="text-gray-300">|</span>
          <span className="font-semibold text-gray-900 text-sm">Analyze resume</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12">
        {loading ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
            <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mx-auto mb-6" />
            <p className="font-medium text-gray-900 mb-1">Analyzing your resume</p>
            <p className="text-sm text-gray-400 mb-8">Claude is reading every detail…</p>
            <ul className="space-y-3 max-w-xs mx-auto text-left">
              {steps.map((s, i) => (
                <li key={i} className={`flex items-center gap-3 text-sm ${
                  i < step ? "text-emerald-600" : i === step ? "text-indigo-600 font-medium" : "text-gray-300"
                }`}>
                  <span className="text-base">
                    {i < step ? "✓" : i === step ? "⟳" : "○"}
                  </span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-2xl font-semibold text-gray-900">Upload your resume</h1>
              <p className="text-gray-500 text-sm mt-1">Get ATS score, skill gaps, job role matches, and improvement tips.</p>
            </div>

            <div
              className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${
                drag ? "border-indigo-400 bg-indigo-50" : "border-gray-300 bg-white hover:border-indigo-300"
              }`}
              onClick={() => fileRef.current.click()}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={handleDrop}
            >
              <input
                ref={fileRef} type="file" accept=".pdf,.txt"
                className="hidden"
                onChange={(e) => handleFile(e.target.files[0])}
              />

              {file ? (
                <div>
                  <div className="w-14 h-14 bg-indigo-50 rounded-xl flex items-center justify-center mx-auto mb-4 text-2xl">📄</div>
                  <p className="font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-400 mt-1">{(file.size / 1024).toFixed(0)} KB · Click to change</p>
                </div>
              ) : (
                <div>
                  <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4 text-2xl text-gray-400">↑</div>
                  <p className="font-medium text-gray-700">Drop your resume here</p>
                  <p className="text-sm text-gray-400 mt-1">PDF or TXT · Up to 5 MB</p>
                </div>
              )}
            </div>

            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={!file}
              className="w-full mt-6 bg-indigo-600 text-white rounded-xl py-3 font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {file ? "Analyze resume →" : "Choose a file first"}
            </button>
          </>
        )}
      </main>
    </div>
  );
}
