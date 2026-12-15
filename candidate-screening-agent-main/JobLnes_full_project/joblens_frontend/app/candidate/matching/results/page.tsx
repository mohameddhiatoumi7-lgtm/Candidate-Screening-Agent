"use client";

import React, { useEffect, useState } from "react";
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

export default function MatchResultPage() {
  const [match, setMatch] = useState<MatchResult | null>(null);
  const router = useRouter();

  useEffect(() => {
    const storedMatch = localStorage.getItem("selectedMatch");
    if (storedMatch) {
      setMatch(JSON.parse(storedMatch));
    }
  }, []);

  if (!match) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center">
        <p className="text-gray-500">Chargement des détails du match...</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto bg-gray-50 min-h-screen">
      <button
        onClick={() => router.back()}
        className="mb-6 bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg transition-all"
      >
        &larr; Retour
      </button>

      <div className="bg-white shadow-lg rounded-xl p-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Détails du Match</h1>
            {/* <p className="text-md text-gray-500 mt-1">
              CV ID: {match.cv_id} | Job ID: {match.job_id}
            </p> */}
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-blue-600">Score Final</p>
            <p className="text-4xl font-bold text-blue-600">
              {(match.final_score * 100).toFixed(1)}%
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <h3 className="text-md font-semibold text-blue-800">Similarité Sémantique</h3>
            <p className="text-2xl font-bold text-blue-800 mt-1">
              {(match.similarity_score * 100).toFixed(1)}%
            </p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <h3 className="text-md font-semibold text-green-800">Score LLM</h3>
            <p className="text-2xl font-bold text-green-800 mt-1">{match.llm_score} / 100</p>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-3">
            Analyse par l'IA
          </h2>
          <div className="prose prose-lg max-w-none text-gray-700 bg-gray-100 p-6 rounded-md">
            <p className="whitespace-pre-line">{match.llm_explanation}</p>
          </div>
        </div>
      </div>
    </div>
  );
}