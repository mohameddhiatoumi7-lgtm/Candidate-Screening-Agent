"use client";
import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export default function ApplyForm() {
  const params = useSearchParams();
  const router = useRouter();
  const jobId = params.get("id");

  const [fullName, setFullName] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [motivation, setMotivation] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cvFile) {
      alert("Please upload your CV (PDF).");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("cv_file", cvFile);

      // Parse le CV
      const parseResponse = await fetch("http://localhost:8000/agents/cv/parse", {
        method: "POST",
        body: formData,
      });
      if (!parseResponse.ok) throw new Error("Failed to parse CV.");
      const cvData = await parseResponse.json();

      const userStr = localStorage.getItem("user");
      if (!userStr) throw new Error("User not found.");
      const user = JSON.parse(userStr);

      const jobRes = await fetch(`http://localhost:8000/jobs/${jobId}`);
      const job = await jobRes.json();

      const application = {
        candidate_id: user._id,
        full_name: fullName || user.full_name,
        cv_json: cvData,
        job_offer: job,
        motivation_text: motivation,
      };

      const response = await fetch(`http://localhost:8000/job-applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(application),
      });

      if (!response.ok) throw new Error("Failed to submit application.");
      alert("Application submitted successfully!");
      router.push("/candidate/jobs");
    } catch (err) {
      console.error(err);
      alert((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-12">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Apply for this Job</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>

            <div>
              <Label htmlFor="cvFile">Upload CV (PDF)</Label>
              <Input type="file" id="cvFile" accept=".pdf" onChange={(e) => setCvFile(e.target.files?.[0] || null)} />
            </div>

            <div>
              <Label htmlFor="motivation">Motivation Letter</Label>
              <Textarea
                id="motivation"
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                className="min-h-[150px]"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Submitting..." : "Submit Application"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
