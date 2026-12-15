"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type MatchResult = {
  cv_id: string;
  job_id: string;
  similarity_score: number;
  llm_explanation: string;
  llm_score: number;
  final_score: number;
  name?: string;
};

export default function RecruiterMatchingPage() {
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const jobId = "68fe0135913ed562e271e124";
    handleMatch(jobId);
  }, []);

  const handleViewDetails = (match: MatchResult) => {
    localStorage.setItem("selectedMatch", JSON.stringify(match));
    router.push("/recruiter/matching/results");
  };

  const handleMatch = async (jobId: string) => {
    setLoading(true);
    setError(null);
    setMatches([]);

    try {
      console.log("🔍 Envoi du Job ID:", jobId);

      const publicBase = process.env.NEXT_PUBLIC_APP2_API_BASE;
      const normalizeBase = (b: string) => b.replace(/\/match$/i, "").replace(/\/+$/g, "");
      const proxyUrl = `http://41.225.2.218:8000/app2/api/match/job/${encodeURIComponent(jobId)}`;

      let res: Response | null = null;
      let attemptedDirect = false;

      if (publicBase) {
        attemptedDirect = true;
        const base = normalizeBase(publicBase);
        const directUrl = `${base}/match/job/${encodeURIComponent(jobId)}`;
        console.log("🔗 Attempting direct fetch to:", directUrl);
        try {
          res = await fetch(directUrl, {
            method: "GET",
            headers: {
              Accept: "application/json",
              "ngrok-skip-browser-warning": "true",
            },
            mode: "cors",
          });
        } catch (directErr) {
          console.warn("Direct fetch failed, will fallback to proxy:", directErr);
          res = null;
        }
      }

      if (!res) {
        console.log("🔄 Using proxy URL:", proxyUrl);
        res = await fetch(proxyUrl, {
          method: "GET",
          headers: { Accept: "application/json" },
        });
      } else {
        const ct = res.headers.get("content-type") || "";
        if (!res.ok || !ct.includes("application/json")) {
          console.warn("Direct fetch returned non-JSON or non-ok, falling back to proxy. status:", res.status, "content-type:", ct);
          res = await fetch(proxyUrl, {
            method: "GET",
            headers: { Accept: "application/json" },
          });
        }
      }

      if (!res.ok) {
        const errorText = await res.text();
        let errorMessage = `Error ${res.status}`;
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.message || errorJson.error || errorText;
        } catch {
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await res.json();
      console.log("📊 Match results:", data);

      if (Array.isArray(data)) {
        setMatches(data);
      } else {
        console.error("Unexpected response format:", data);
        throw new Error("Format de réponse inattendu");
      }
    } catch (err) {
      console.error("❌ Error during match:", err);
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Matching des CVs</h1>

      {loading && (
        <div className="text-center">
          <p className="text-lg font-semibold">Recherche en cours...</p>
          <p className="text-gray-500">Nous recherchons les meilleurs candidats pour cette offre.</p>
        </div>
      )}

      {error && (
        <div className="mb-8 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {matches.length > 0 ? (
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Résultats du matching ({matches.length})
          </h2>
          <div className="grid gap-6">
            {matches.map((match, index) => (
              <div
                key={`${match.cv_id}-${match.job_id}-${index}`}
                className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      Candidate name: {match.name}
                    </h3>
                    {/* <p className="text-sm text-gray-500">Job ID: {match.job_id}</p> */}
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      Score: {(match.final_score * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleViewDetails(match)}
                  className="w-full mt-4 bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 px-4 rounded-lg transition-all"
                >
                  Voir les détails
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        !loading &&
        !error && (
          <div className="text-center text-gray-500">
            Aucun candidat trouvé pour cette offre.
          </div>
        )
      )}
    </div>
  );
}
