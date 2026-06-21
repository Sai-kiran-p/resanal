import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../utils/api";

function ScoreRing({ score, size = 80 }) {
  const color = score >= 70 ? "#10b981" : score >= 45 ? "#f59e0b" : "#ef4444";
  const r = 30, cx = 40, cy = 40;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <svg width={size} height={size} viewBox="0 0 80 80">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f3f4f6" strokeWidth="6" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="6"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        transform="rotate(-90 40 40)" />
      <text x="40" y="45" textAnchor="middle" fontSize="14" fontWeight="600" fill={color}>
        {score}
      </text>
    </svg>
  );
}

function Tag({ label, type }) {
  const styles = {
    green:  "bg-emerald-50 text-emerald-700",
    red:    "bg-red-50 text-red-700",
    purple: "bg-indigo-50 text-indigo-700",
    amber:  "bg-amber-50 text-amber-700",
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[type] || styles.purple}`}>
      {label}
    </span>
  );
}

export default function Result() {
  const { id }       = useParams();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState("");

  useEffect(() => {
    api.get(`/api/resume/${id}/analysis`)
      .then(({ data }) => setData(data))
      .catch(() => setError("Could not load this analysis."))
      .finally(() => setLoading(false));
  }, [id]);

  const parse = (val) => {
    if (!val) return [];
    try { return JSON.parse(val); } catch { return []; }
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center text-gray-400">Loading analysis…</div>
  );

  if (error) return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <p className="text-red-500 mb-4">{error}</p>
        <Link to="/dashboard" className="text-indigo-600 text-sm">← Back to dashboard</Link>
      </div>
    </div>
  );

  const strengths    = parse(data.strengths);
  const missing      = parse(data.missingSkills);
  const suggestions  = parse(data.suggestions);
  const roles        = parse(data.jobRoles);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <Link to="/dashboard" className="text-gray-400 hover:text-gray-600 text-sm">← Dashboard</Link>
          <span className="text-gray-300">|</span>
          <span className="font-semibold text-gray-900 text-sm">Resume analysis</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">

        {/* Summary */}
        {data.summary && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-6 py-4">
            <p className="text-sm text-indigo-800 leading-relaxed">{data.summary}</p>
          </div>
        )}

        {/* Scores */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Overall score", score: data.overallScore },
            { label: "ATS score",     score: data.atsScore },
          ].map(({ label, score }) => (
            <div key={label} className="bg-white border border-gray-200 rounded-xl p-6 flex items-center gap-4">
              <ScoreRing score={score} />
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{label}</p>
                <p className="text-2xl font-semibold text-gray-900">{score}<span className="text-sm text-gray-400 font-normal">/100</span></p>
              </div>
            </div>
          ))}
        </div>

        {/* Job roles */}
        {roles.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Job role matches</h2>
            <div className="grid grid-cols-3 gap-3">
              {roles.map((r, i) => (
                <div key={i} className={`rounded-xl p-4 text-center border ${
                  i === 0 ? "border-indigo-200 bg-indigo-50" : "border-gray-100 bg-gray-50"
                }`}>
                  <p className={`text-xl font-semibold ${i === 0 ? "text-indigo-700" : "text-gray-700"}`}>
                    {r.match}%
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{r.role}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Strengths + Missing */}
        <div className="grid grid-cols-2 gap-4">
          {strengths.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">✓ Strengths</h2>
              <div className="flex flex-wrap gap-2">
                {strengths.map((s, i) => <Tag key={i} label={s} type="green" />)}
              </div>
            </div>
          )}
          {missing.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">⚠ Missing skills</h2>
              <div className="flex flex-wrap gap-2">
                {missing.map((s, i) => <Tag key={i} label={s} type="red" />)}
              </div>
            </div>
          )}
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Improvement suggestions</h2>
            <div className="space-y-3">
              {suggestions.map((s, i) => (
                <div key={i} className="flex gap-3 bg-gray-50 rounded-lg p-4">
                  <div className="w-6 h-6 bg-indigo-600 text-white rounded-md text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <div>
                    <p className="text-sm text-gray-800 leading-relaxed">{s.text || s}</p>
                    {s.category && (
                      <span className="mt-1.5 inline-block text-xs text-gray-400">{s.category}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-center pb-4">
          <Link to="/upload" className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
            Analyze another resume
          </Link>
        </div>
      </main>
    </div>
  );
}
