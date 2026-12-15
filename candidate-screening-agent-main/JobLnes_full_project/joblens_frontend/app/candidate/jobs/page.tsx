"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

const truncateWords = (text: string, numWords: number): string => {
  if (!text) return '';
  const words = text.split(' ');
  return words.length <= numWords ? text : words.slice(0, numWords).join(' ') + '...';
};

export default function JobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [appliedJobs, setAppliedJobs] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState<string | null>(null);
  const [generatedLetter, setGeneratedLetter] = useState<{ text: string; pdf: string } | null>(null);

  // 🔹 Charger la liste des offres + les applications
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch("http://localhost:8000/jobs/");
        if (!res.ok) throw new Error("Failed to fetch job offers.");
        const data = await res.json();
        setJobs(data);
      } catch (err) {
        setError((err as Error).message);
      }
    };

    const fetchAppliedJobs = async () => {
      try {
        const res = await fetch("http://localhost:8000/job-applications");
        if (res.ok) {
          const data = await res.json();
          setAppliedJobs(data);
        }
      } catch (err) {
        console.error("Error fetching applied jobs:", err);
      }
    };

    Promise.all([fetchJobs(), fetchAppliedJobs()]).then(() => setLoading(false));
  }, []);

  // 🔹 Génération de la lettre à partir d'une offre
  const handleGenerateCoverLetter = async (jobId: string) => {
    setIsGenerating(jobId);
    try {
      const response = await fetch(`http://localhost:8000/jobs/${jobId}`);
      if (!response.ok) throw new Error("Job not found.");
      const job = await response.json();

      const userStr = localStorage.getItem("user");
      const cvJsonStr = localStorage.getItem("cv_json");
      if (!userStr || !cvJsonStr) {
        alert("⚠️ Please upload or parse your CV first.");
        return;
      }

      const cvJson = JSON.parse(cvJsonStr);

      // 🔥 Appel API pour générer la lettre
      const coverRes = await fetch(`http://localhost:8000/jobs/${jobId}/generate-cover-letter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv_json: cvJson }),
      });

      if (!coverRes.ok) throw new Error("Failed to generate cover letter.");
      const data = await coverRes.json();

      // ✅ Stocker pour l’utiliser dans le formulaire Apply
      localStorage.setItem("generated_cover_letter", data.cover_letter);

      // ✅ Afficher la lettre dans la modale
      setGeneratedLetter({
        text: data.cover_letter,
        pdf: data.pdf_path,
      });
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setIsGenerating(null);
    }
  };

  // ✅ Vérifie si une offre est déjà appliquée
  const isJobApplied = (jobId: string): boolean => {
    return appliedJobs.some(app => app.job_offer?._id === jobId);
  };

  return (
    <div className="p-8">
      {/* 🧩 Section principale : Offres disponibles */}
      <h1 className="text-3xl font-bold mb-6">Job Opportunities</h1>

      {loading ? (
        <p>Loading job offers...</p>
      ) : error ? (
        <p className="text-destructive">Error: {error}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <Card key={job._id} className="flex flex-col">
                <CardHeader className="flex flex-col">
                  <div className="flex justify-between items-center">
                    <CardTitle>{job.title || "No title"}</CardTitle>
                    {isJobApplied(job._id) && (
                      <Badge variant="success" className="bg-green-500 text-white">
                        ✅ Applied
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{job.location || "N/A"}</p>
                </CardHeader>

                <CardContent className="grow">
                  <p className="text-sm mb-4">{truncateWords(job.description || "", 50)}</p>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {job.experienceLevel && <Badge variant="secondary">{job.experienceLevel}</Badge>}
                    {job.workType && <Badge variant="secondary">{job.workType}</Badge>}
                    {job.salary && <Badge variant="outline">{job.salary}</Badge>}
                  </div>
                </CardContent>

                <CardFooter className="flex justify-between mt-auto gap-2">
                  <Button onClick={() => router.push(`/candidate/apply?id=${job._id}`)}>
                    {isJobApplied(job._id) ? "View Application" : "Apply"}
                  </Button>

                  <Button
                    variant="secondary"
                    onClick={() => handleGenerateCoverLetter(job._id)}
                    disabled={isGenerating === job._id}
                  >
                    {isGenerating === job._id ? "Generating..." : "Generate Cover Letter"}
                  </Button>
                </CardFooter>
              </Card>
            ))
          ) : (
            <p>No job offers found.</p>
          )}
        </div>
      )}

      {/* 🧾 Section : Jobs déjà appliqués */}
      <h2 className="text-2xl font-semibold mb-4">Jobs Applied</h2>

      {appliedJobs.length === 0 ? (
        <p className="text-muted-foreground">You haven’t applied to any jobs yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {appliedJobs.map((app) => (
            <Card key={app._id}>
              <CardHeader>
                <CardTitle>{app.job_offer?.title || "Untitled Job"}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {app.job_offer?.location || "Location unknown"}
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-sm mb-2">
                  {truncateWords(app.job_offer?.description || "", 40)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Applied on {new Date(app.created_at).toLocaleDateString()}
                </p>
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                <Button
                  variant="secondary"
                  onClick={() => router.push(`/candidate/apply?id=${app.job_offer?._id}`)}
                >
                  View Application
                </Button>
                {app.generated_cover_letter && (
                  <a
                    href={`http://localhost:8000${app.generated_cover_letter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 underline text-sm"
                  >
                    📄 View Letter
                  </a>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* 🔥 Modale affichant la lettre générée */}
      <Dialog open={!!generatedLetter} onOpenChange={() => setGeneratedLetter(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Your Generated Cover Letter</DialogTitle>
          </DialogHeader>
          <div className="prose max-h-[70vh] overflow-y-auto whitespace-pre-wrap p-4">
            {generatedLetter?.text}
          </div>
          {generatedLetter?.pdf && (
            <a
              href={`http://localhost:8000${generatedLetter.pdf}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              📄 Download PDF
            </a>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// 🔹 Types
interface Job {
  _id: string;
  title: string;
  location?: string;
  description?: string;
  experienceLevel?: string;
  workType?: string;
  salary?: string;
}

interface JobApplication {
  _id: string;
  created_at: string;
  job_offer?: Job;
  generated_cover_letter?: string;
}
