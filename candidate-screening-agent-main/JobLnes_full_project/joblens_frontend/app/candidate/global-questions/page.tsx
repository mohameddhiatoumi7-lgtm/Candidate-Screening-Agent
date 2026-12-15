"use client";

import React, { useState, useEffect } from "react";

type Option = {
  option_id: string;
  option_text: string;
  is_correct: boolean;
};

type Question = {
  question_text: string;
  question_type_code: string;
  domain_name: string;
  specialty_name: string;
  skill_name: string;
  skill_type_code: string;
  question_difficulty_level: number;
  question_skill_level_tested: number;
  question_estimated_time_seconds: number;
  question_options: Option[];
  question_source_type: string;
  question_review_status: string;
};

type Skill = {
  skill_name: string;
  skill_type_code: string;
};

interface CVData {
  cand_self_reported_skills?: Skill[];
}

export default function GlobalQuestionsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Ajout des états pour les réponses du candidat et la validation du quiz
  const [userAnswers, setUserAnswers] = useState<{ [questionIdx: number]: string }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    const cvData = localStorage.getItem("cv_json");
    if (cvData) {
      try {
        const parsedCv: CVData = JSON.parse(cvData);
        if (parsedCv.cand_self_reported_skills) {
          setSkills(parsedCv.cand_self_reported_skills);
        }
      } catch (error) {
        console.error("Failed to parse CV data from local storage", error);
        setError("Échec du chargement des compétences du CV.");
      }
    }
  }, []);

  const generateQuestions = async () => {
    setLoading(true);
    setError(null);
    setQuestions([]);
    setUserAnswers({});
    setQuizSubmitted(false);
    try {
      console.log("Payload envoyé à l'API:", { cand_self_reported_skills: skills });

      // Prefer direct calls to NEXT_PUBLIC_APP1_API_BASE for browser testing (ngrok),
      // otherwise use the Next proxy at /api/external/app1/...
      const publicBase = process.env.NEXT_PUBLIC_APP1_API_BASE;
      const normalizeBase = (b: string) => b.replace(/\/api\/v1\/global-eval$/i, "").replace(/\/+$/g, "");
      const proxyUrl = `http://41.225.2.218:8000/app1/api/v1/global-eval`;

      let res: Response;
      if (publicBase) {
        const base = normalizeBase(publicBase);
        const directUrl = `${base}/api/v1/global-eval`;
        console.log("🔗 Attempting direct POST to:", directUrl);
        try {
          res = await fetch(directUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            mode: "cors",
            body: JSON.stringify({ cand_self_reported_skills: skills }),
          });
        } catch (err) {
          console.warn("Direct fetch failed, falling back to proxy:", err);
          res = await fetch(proxyUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cand_self_reported_skills: skills }),
          });
        }
      } else {
        res = await fetch(proxyUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cand_self_reported_skills: skills }),
        });
      }
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Erreur API (${res.status}): ${errorText}`);
      }
      const data = await res.json();
      if (!data.generated_questions) {
        throw new Error("Réponse invalide : 'generated_questions' manquant.");
      }
      setQuestions(data.generated_questions);
    } catch (err: any) {
      console.error("❌ Erreur API :", err);
      setError(err.message || "Une erreur inattendue est survenue.");
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour sélectionner une réponse
  const handleOptionSelect = (questionIdx: number, optionId: string) => {
    setUserAnswers((prev) => ({ ...prev, [questionIdx]: optionId }));
  };

  // Fonction pour soumettre le quiz
  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        Générateur de questions globales
      </h1>
      <div className="flex gap-2 mb-4">
        <button
          onClick={generateQuestions}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all"
          disabled={loading}
        >
          {loading ? "Génération..." : "Générer les questions"}
        </button>
      </div>
      {error && (
        <p className="text-red-500 mt-2 font-medium">❌ {error}</p>
      )}
      {/* Affichage du quiz */}
      {questions.length > 0 && !quizSubmitted && (
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">Quiz généré</h2>
          {questions.map((q, idx) => (
            <div key={idx} className="mb-6 p-4 border rounded-lg bg-card">
              <div className="font-semibold mb-2">{q.question_text}</div>
              <div className="mb-2 text-sm text-muted-foreground">
                Domaine : {q.domain_name} | Spécialité : {q.specialty_name} | Compétence : {q.skill_name}
              </div>
              <div className="mb-2 text-xs text-muted-foreground">
                Type : {q.question_type_code} | Difficulté : {q.question_difficulty_level} | Temps estimé : {q.question_estimated_time_seconds}s
              </div>
              <div>
                {q.question_options && q.question_options.map((opt) => (
                  <label key={opt.option_id} className="flex items-center mb-1 cursor-pointer">
                    <input
                      type="radio"
                      name={`question-${idx}`}
                      value={opt.option_id}
                      checked={userAnswers[idx] === opt.option_id}
                      onChange={() => handleOptionSelect(idx, opt.option_id)}
                      className="mr-2"
                      disabled={quizSubmitted}
                    />
                    <span className="mr-2 font-bold">{opt.option_id}.</span>
                    <span>{opt.option_text}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          <button
            className="px-6 py-2 bg-primary text-white rounded-lg font-semibold mt-4"
            onClick={handleSubmitQuiz}
            disabled={Object.keys(userAnswers).length !== questions.length}
          >
            Valider mes réponses
          </button>
        </div>
      )}
      {/* Affichage des résultats après soumission */}
      {questions.length > 0 && quizSubmitted && (
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">Résultats du quiz</h2>
          {/* Calcul du score et affichage du critère de succès */}
          {(() => {
            const total = questions.length;
            const correct = questions.reduce((acc, q, idx) => {
              const userAnswer = userAnswers[idx];
              const correctOption = q.question_options.find((opt) => opt.is_correct);
              return acc + (userAnswer === correctOption?.option_id ? 1 : 0);
            }, 0);
            const percent = Math.round((correct / total) * 100);
            return (
              <div className="mb-6 p-4 rounded-lg text-center">
                <div className="text-lg font-semibold mb-2">
                  Score : {correct} / {total} ({percent}%)
                </div>
                {percent >= 70 ? (
                  <div className="text-green-700 font-bold text-xl">🎉 Succès ! Vous avez réussi le quiz.</div>
                ) : (
                  <div className="text-red-700 font-bold text-xl">❌ Échec. Vous n'avez pas atteint le seuil de réussite (70%).</div>
                )}
              </div>
            );
          })()}
          {questions.map((q, idx) => {
            const userAnswer = userAnswers[idx];
            const correctOption = q.question_options.find((opt) => opt.is_correct);
            const isCorrect = userAnswer === correctOption?.option_id;
            return (
              <div key={idx} className={`mb-6 p-4 border rounded-lg ${isCorrect ? 'bg-green-50 border-green-400' : 'bg-red-50 border-red-400'}`}>
                <div className="font-semibold mb-2">{q.question_text}</div>
                <div className="mb-2 text-sm text-muted-foreground">
                  Domaine : {q.domain_name} | Spécialité : {q.specialty_name} | Compétence : {q.skill_name}
                </div>
                <div className="mb-2 text-xs text-muted-foreground">
                  Type : {q.question_type_code} | Difficulté : {q.question_difficulty_level} | Temps estimé : {q.question_estimated_time_seconds}s
                </div>
                <div>
                  {q.question_options && q.question_options.map((opt) => (
                    <div key={opt.option_id} className="flex items-center mb-1">
                      <span className="mr-2 font-bold">{opt.option_id}.</span>
                      <span>{opt.option_text}</span>
                      {opt.option_id === correctOption?.option_id && (
                        <span className="ml-2 text-green-600 font-bold">(Bonne réponse)</span>
                      )}
                      {opt.option_id === userAnswer && !isCorrect && (
                        <span className="ml-2 text-red-600 font-bold">(Votre réponse)</span>
                      )}
                      {opt.option_id === userAnswer && isCorrect && (
                        <span className="ml-2 text-green-600 font-bold">(Votre réponse correcte)</span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-xs text-muted-foreground">
                  Source : {q.question_source_type} | Statut : {q.question_review_status}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}