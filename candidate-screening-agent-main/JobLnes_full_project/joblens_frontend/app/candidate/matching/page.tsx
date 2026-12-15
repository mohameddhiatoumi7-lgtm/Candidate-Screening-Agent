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
  title?: string;
  description?: string;
};

export default function MatchingPage() {
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const cvId = "68fe0da7b415e5af9c8e3a74";
    handleMatch(cvId);
  }, []);

  const handleViewDetails = (match: MatchResult) => {
    localStorage.setItem("selectedMatch", JSON.stringify(match));
    router.push("/candidate/matching/results");
  };

  const handleMatch = async (cvId: string) => {
    setLoading(true);
    setError(null);
    setMatches([]);

    try {
      console.log("🔍 Envoi du CV ID:", cvId);

      const publicBase = process.env.NEXT_PUBLIC_APP2_API_BASE;
      const normalizeBase = (b: string) => b.replace(/\/match$/i, "").replace(/\/+$/g, "");
      const proxyUrl = `http://41.225.2.218:8000/app2/api/match/${encodeURIComponent(cvId)}`;

      let res: Response | null = null;
      let attemptedDirect = false;

      if (publicBase) {
        attemptedDirect = true;
        const base = normalizeBase(publicBase);
        const directUrl = `${base}/match/${encodeURIComponent(cvId)}`;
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
        console.log(" Using proxy URL:", proxyUrl);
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

      const rawClone = res.clone();
      const rawBody = await rawClone.text().catch(() => "<no body>");
      const headersObj: Record<string, string> = {};

      const contentType = res.headers.get("content-type") || "";
      const looksLikeHtml = rawBody && /<!doctype\s+html|<html|ngrok/i.test(rawBody);
      let data: any;

      if (!res.ok || !contentType.includes("application/json") || looksLikeHtml) {
        if (attemptedDirect) {
          console.warn("Direct fetch returned non-ok; falling back to proxy. status:", res.status, "content-type:", contentType, "body:", rawBody);

          const proxyResponse = await fetch(`/api/external/app2/match/${encodeURIComponent(cvId)}`, {
            method: "GET",
            headers: { Accept: "application/json" },
          });

          const proxyRaw = await proxyResponse.clone().text().catch(() => "<no body>");
          const proxyCt = proxyResponse.headers.get("content-type") || "";

          if (!proxyResponse.ok) {
            let proxyMsg = proxyRaw;
            if (proxyCt.includes("application/json")) {
              try {
                const parsed = JSON.parse(proxyRaw);
                proxyMsg = parsed.detail || parsed.message || JSON.stringify(parsed);
              } catch {}
            }
            throw new Error(`Erreur API (${proxyResponse.status}) : ${proxyMsg}`);
          }

          if (!proxyCt.includes("application/json")) {
            throw new Error(`Réponse non-JSON reçue via proxy (content-type: ${proxyCt}) : ${proxyRaw}`);
          }

          data = await proxyResponse.json();
        } else {
          if (contentType.includes("application/json")) {
            let errMsg = rawBody;
            try {
              const parsed = JSON.parse(rawBody);
              errMsg = parsed.detail || parsed.message || JSON.stringify(parsed);
            } catch {}
            throw new Error(`Erreur API (${res.status}) pour ${proxyUrl} : ${errMsg}`);
          }

          throw new Error(`Réponse non-JSON reçue (content-type: ${contentType}) : ${rawBody}`);
        }
      } else {
        data = await res.json();
      }

      if (!Array.isArray(data)) {
        throw new Error("Réponse invalide : tableau attendu.");
      }

      setMatches(data.slice(0, 5)); // top 5 offres
    } catch (err: any) {
      console.error("❌ Erreur API matching :", err);
      setError(err.message || "Erreur inattendue lors du matching.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">🔗 Matching CV ↔ Offres</h1>

      {loading && (
        <div className="text-center">
          <p className="text-lg font-semibold">Analyse en cours...</p>
          <p className="text-gray-500">Nous recherchons les meilleures offres pour votre profil.</p>
        </div>
      )}

      {error && <p className="text-red-600 mb-4 font-medium text-center">❌ {error}</p>}

      {!loading && matches.length > 0 && (
        <div className="mt-6 space-y-4">
          <h2 className="text-2xl font-semibold mb-4">Top 5 des offres correspondantes</h2>
          {matches.map((m, idx) => (
            <div
              key={idx}
              className="border rounded-lg shadow-sm p-4 bg-white hover:shadow-md transition-all"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-xl text-gray-800">
                    Offre #{idx + 1} — Titre: {m.title}
                  </h3>
                  <p className="text-gray-600 text-sm mt-1">
                    Similarité: {(m.similarity_score * 100).toFixed(1)}% | Score LLM: {m.llm_score}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-semibold bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                    {(m.final_score * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="mt-4">
                <button
                  onClick={() => handleViewDetails(m)}
                  className="bg-gray-700 hover:bg-gray-800 text-white px-4 py-2 rounded-lg text-sm transition-all"
                >
                  Voir les détails
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && matches.length === 0 && !error && (
        <p className="text-gray-500 text-center mt-10">
          Aucune offre correspondante trouvée pour le moment.
        </p>
      )}
    </div>
  );
}