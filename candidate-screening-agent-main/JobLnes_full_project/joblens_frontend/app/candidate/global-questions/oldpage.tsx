"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

type MatchResult = {
  cv_id: string;
  job_id: string;
  similarity_score: number;
  llm_explanation: string;
  llm_score: number;
  final_score: number;
};

export default function MatchingPage() {
  const [cvId, setCvId] = useState("");
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  const handleViewDetails = (match: MatchResult) => {
    localStorage.setItem("selectedMatch", JSON.stringify(match));
    router.push("/candidate/matching/results");
  };

  const handleMatch = async () => {
    if (!cvId.trim()) {
      setError("Veuillez entrer un CV ID.");
      return;
    }

    setLoading(true);
    setError(null);
    setMatches([]);

    try {
      console.log("🔍 Envoi du CV ID:", cvId);

  // Si NEXT_PUBLIC_APP2_API_BASE est défini (ex: https://<ngrok>/app2),
  // appeler directement l'upstream depuis le navigateur pour test rapide.
  // Sinon, utiliser le proxy Next (/api/external/app2/...)
  const publicBase = process.env.NEXT_PUBLIC_APP2_API_BASE;
  // Normalize public base: keep any /app2 prefix but remove a trailing /match or /api/match
  // and trim trailing slashes. This aligns direct calls with the Next rewrites.
  const normalizeBase = (b: string) => b.replace(/\/match$/i, "").replace(/\/+$/g, "");
  const proxyUrl = `/api/external/app2/match/${encodeURIComponent(cvId)}`;

      let res: Response | null = null;
      let attemptedDirect = false;

      if (publicBase) {
        attemptedDirect = true;
        const base = normalizeBase(publicBase);
        // Use /match/<cvId> to match the proxy rewrite destination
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

      // If direct not attempted or failed, try proxy
      if (!res) {
        console.log("� Using proxy URL:", proxyUrl);
        res = await fetch(proxyUrl, {
          method: "GET",
          headers: { Accept: "application/json" },
        });
      } else {
        // If direct returned but not JSON or not ok, fallback to proxy
        const ct = res.headers.get("content-type") || "";
        if (!res.ok || !ct.includes("application/json")) {
          console.warn("Direct fetch returned non-JSON or non-ok, falling back to proxy. status:", res.status, "content-type:", ct);
          res = await fetch(proxyUrl, {
            method: "GET",
            headers: { Accept: "application/json" },
          });
        }
      }

      // Capture raw response for debugging without consuming the original stream
      const rawClone = res.clone();
      const rawBody = await rawClone.text().catch(() => "<no body>");
      const headersObj: Record<string, string> = {};

      // If response is not OK, attempt proxy fallback (unless already proxy)
      const contentType = res.headers.get("content-type") || "";
      const looksLikeHtml = rawBody && /<!doctype\s+html|<html|ngrok/i.test(rawBody);
      let data: any;

      if (!res.ok || !contentType.includes("application/json") || looksLikeHtml) {
        // If we attempted a direct call and it returned HTML or non-JSON, try the proxy as a fallback.
        if (attemptedDirect) {
          console.warn("Direct fetch returned non-JSON or non-ok; falling back to proxy. status:", res.status, "content-type:", contentType);
          // try proxy
          const proxyResponse = await fetch(`/api/external/app2/match/${encodeURIComponent(cvId)}`, {
            method: "GET",
            headers: { Accept: "application/json" },
          });
          const proxyRaw = await proxyResponse.clone().text().catch(() => "<no body>");
          const proxyCt = proxyResponse.headers.get("content-type") || "";

          if (!proxyResponse.ok) {
            throw new Error(`Erreur API (${proxyResponse.status}) : ${proxyRaw}`);
          }

          if (!proxyCt.includes("application/json")) {
            throw new Error(`Réponse non-JSON reçue via proxy (content-type: ${proxyCt}) : ${proxyRaw}`);
          }

          data = await proxyResponse.json();
        } else {
          // No direct attempt or already proxy — throw using rawBody
          throw new Error(`Réponse non-JSON reçue (content-type: ${contentType}) : ${rawBody}`);
        }
      } else {
        // All good: parse JSON from the original response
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

      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Entrez un CV ID (ex: 68fe0da7b415e5af9c8e3a73)"
          value={cvId}
          onChange={(e) => setCvId(e.target.value)}
          className="flex-grow border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <button
          onClick={handleMatch}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg transition-all"
        >
          {loading ? "Analyse..." : "Lancer le matching"}
        </button>
      </div>

      {error && <p className="text-red-600 mb-4 font-medium">❌ {error}</p>}

      {matches.length > 0 && (
        <div className="mt-6 space-y-4">
          {matches.map((m, idx) => (
            <div
              key={idx}
              className="border rounded-lg shadow-sm p-4 bg-white hover:shadow-md transition-all"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="font-bold text-xl text-gray-800">
                    Offre #{idx + 1} — ID: {m.job_id}
                  </h2>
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
          🔍 Entrez un CV ID et lancez le matching pour voir les résultats.
        </p>
      )}
    </div>
  );
}
