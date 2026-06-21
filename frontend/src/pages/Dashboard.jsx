import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/resume/history")
      .then(({ data }) => setResumes(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const scoreColor = (s) =>
    s >= 70 ? "text-emerald-600 bg-emerald-50" :
    s >= 45 ? "text-amber-600 bg-amber-50" :
              "text-red-600 bg-red-50";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold">R</span>
            </div>
            <span className="font-semibold text-gray-900">ResumeAI</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">Hi, {user?.name}</span>
            <button
              onClick={() => { logout(); navigate("/login"); }}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Resume history</h1>
            <p className="text-gray-500 text-sm mt-1">{resumes.length} resume{resumes.length !== 1 ? "s" : ""} analyzed</p>
          </div>
          <Link
            to="/upload"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            + Analyze new resume
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading…</div>
        ) : resumes.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
            <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📄</span>
            </div>
            <h2 className="text-lg font-medium text-gray-900 mb-2">No resumes yet</h2>
            <p className="text-gray-500 text-sm mb-6">Upload your first resume to get an ATS score and improvement tips.</p>
            <Link
              to="/upload"
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Upload resume
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {resumes.map((r) => (
              <div
                key={r.id}
                onClick={() => navigate(`/result/${r.id}`)}
                className="bg-white border border-gray-200 rounded-xl px-6 py-4 flex items-center justify-between cursor-pointer hover:border-indigo-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-lg">
                    📄
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{r.fileName}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(r.uploadedAt).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short", year: "numeric"
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-xs text-gray-400 mb-1">Overall</p>
                    <span className={`text-sm font-semibold px-2.5 py-0.5 rounded-full ${scoreColor(r.score)}`}>
                      {r.score}/100
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400 mb-1">ATS</p>
                    <span className={`text-sm font-semibold px-2.5 py-0.5 rounded-full ${scoreColor(r.atsScore)}`}>
                      {r.atsScore}/100
                    </span>
                  </div>
                  <span className="text-gray-300 text-lg">›</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
