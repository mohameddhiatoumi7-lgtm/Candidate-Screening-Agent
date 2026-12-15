"use client";

import React, { useState } from "react";

export default function SkillQuestionsPage() {
  const [skillInput, setSkillInput] = useState("");
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Ajout des états pour les réponses du candidat et la validation du quiz
  const [userAnswers, setUserAnswers] = useState<{ [questionIdx: number]: string }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Fonction pour sélectionner une réponse
  const handleOptionSelect = (questionIdx: number, optionId: string) => {
    setUserAnswers((prev) => ({ ...prev, [questionIdx]: optionId }));
  };

  // Fonction pour soumettre le quiz
  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
  };

  const generateQuestions = async () => {
    setLoading(true);
    setError(null);
    setQuestions([]);

    try {
      // On envoie le skill en tant que tableau de string
      const payload = { skills: [skillInput] };
      console.log("Payload envoyé à l'API skill-eval:", payload);

      // Use NEXT_PUBLIC_APP1_API_BASE for direct browser calls when available,
      // otherwise use the Next proxy at /api/external/app1/...
      const publicBase = process.env.NEXT_PUBLIC_APP1_API_BASE;
      // Normalize: remove trailing /api/v1/skill-eval or trailing slashes
      const normalizeBase = (b: string) => b.replace(/\/api\/v1\/skill-eval$/i, "").replace(/\/+$/g, "");
      const query = `skills=${encodeURIComponent(skillInput)}`;
      const proxyUrl = `http://41.225.2.218:8000/app1/api/v1/skill-eval?${query}`;

      let res: Response | null = null;
      let usedUrl = proxyUrl;

      // Try direct if configured, otherwise use proxy. But capture which URL was used
      if (publicBase) {
        //const base = normalizeBase(publicBase);
        const directUrl = `http://41.225.2.218:8000/app1/api/v1/skill-eval?${query}`;
       // http://41.225.2.218:8000/app1/api/v1/skill-eval?skills=
        //const directUrl = `http://41.225.2.218:8000/app1/api/v1/skill-eval?skills=${query}`;
        console.debug("🔗 Attempting direct POST to:", directUrl);
        try {
          res = await fetch(directUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            mode: "cors",
            body: JSON.stringify(payload),
          });
          usedUrl = directUrl;
        } catch (err) {
          console.warn("Direct fetch failed, will fallback to proxy. Error:", err);
          res = null;
        }
      }

      if (!res) {
        // Use proxy
        usedUrl = proxyUrl;
        console.debug("🔄 Using proxy URL:", proxyUrl);
        res = await fetch(proxyUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      // capture raw body for debugging
      const rawText = await res.clone().text().catch(() => "<no body>");
      const headersObj: Record<string, string> = {};
      try {
        res.headers.forEach((v, k) => (headersObj[k] = v));
      } catch {}
      console.debug({ usedUrl, status: res.status, headers: headersObj, bodyPreview: rawText.slice(0, 200) });

      if (!res.ok) {
        // try to extract a useful message from JSON body when possible
        let parsedMsg: string | null = null;
        try {
          const parsed = JSON.parse(rawText);
          parsedMsg = parsed?.message || parsed?.error || JSON.stringify(parsed);
        } catch {
          parsedMsg = null;
        }

        const message = parsedMsg || rawText || `HTTP ${res.status}`;
        throw new Error(`Erreur API (${res.status}) at ${usedUrl}: ${message}`);
      }

      const data = await res.json();

      if (!data.generated_questions) {
        throw new Error("Réponse invalide : 'generated_questions' manquant.");
      }

      setQuestions(data.generated_questions);
    } catch (err: any) {
      console.error("❌ Erreur API skill-eval:", err);
      setError(err.message || "Une erreur inattendue est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4 text-gray-800">
        Générer des questions par compétence
      </h1>

      <div className="mb-4">
        <input
          type="text"
          value={skillInput}
          onChange={e => setSkillInput(e.target.value)}
          placeholder="Entrez une compétence (ex: Python)"
          className="border px-3 py-2 rounded w-full mb-2"
        />
        <button
          onClick={generateQuestions}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          disabled={loading || !skillInput.trim()}
        >
          {loading ? "Génération..." : "Générer les questions"}
        </button>
      </div>

      {error && (
        <p className="text-red-500 mt-2 font-medium">❌ {error}</p>
      )}

      {questions.length > 0 && (
        <div className="mt-6 bg-gray-50 p-4 rounded shadow">
          <h2 className="text-xl font-semibold mb-2">Questions générées :</h2>
          <ul className="list-disc list-inside">
            {questions.map((q, i) => (
              <li key={i} className="mb-1 text-gray-700">
                {q.question_text}
              </li>
            ))}
          </ul>
        </div>
      )}
      {/* Affichage du quiz */}
      {questions.length > 0 && !quizSubmitted && (
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">Quiz généré</h2>
          {questions.map((q, idx) => (
            <div key={idx} className="mb-6 p-4 border rounded-lg bg-card">
              <div className="font-semibold mb-2">{q.question_text}</div>
              <div>
                {q.question_options && q.question_options.map((opt: any, optIdx: number) => (
                  <label key={opt.option_id} className="flex items-center mb-1 cursor-pointer">
                    <input
                      type="radio"
                      name={`question-${idx}`}
                      value={opt.option_id}
                      checked={userAnswers[idx] === opt.option_id}
                      onChange={() => handleOptionSelect(idx, opt.option_id)}
                      className="mr-2"
                    />
                    {opt.option_text}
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
              const correctOption = q.question_options.find((opt: any) => opt.is_correct);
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
            const correctOption = q.question_options.find((opt: any) => opt.is_correct);
            const isCorrect = userAnswer === correctOption?.option_id;
            return (
              <div key={idx} className={`mb-6 p-4 border rounded-lg ${isCorrect ? 'bg-green-50 border-green-400' : 'bg-red-50 border-red-400'}`}>
                <div className="font-semibold mb-2">{q.question_text}</div>
                <div>
                  {q.question_options && q.question_options.map((opt: any, optIdx: number) => (
                    <div key={opt.option_id} className="flex items-center mb-1">
                      <span className={`mr-2 font-bold ${opt.option_id === correctOption?.option_id ? 'text-green-700' : ''}`}>{opt.option_id}.</span>
                      <span>{opt.option_text}</span>
                      {userAnswer === opt.option_id && (
                        <span className={`ml-2 font-bold ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>{isCorrect ? '✔️' : '❌'}</span>
                      )}
                      {opt.option_id === correctOption?.option_id && !isCorrect && (
                        <span className="ml-2 text-green-700 font-bold">(Bonne réponse)</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}