"use client"

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { AlertCircle, Upload } from "lucide-react";

export default function SignupForm({ role }: { role: "candidate" | "recruiter" }) {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "", fullName: "" });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvJson, setCvJson] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [parsingCv, setParsingCv] = useState(false);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setCvFile(file);
      setError("");
      setParsingCv(true);

      const cvFormData = new FormData();
      cvFormData.append("cv_file", file);

      try {
        const response = await fetch("http://localhost:8000/agents/cv/parse", {
          method: "POST",
          body: cvFormData,
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.detail || "Failed to parse CV.");
        }
        const parsedCv = await response.json();
        setCvJson(parsedCv);
      } catch (err) {
        setError((err as Error).message);
        setCvJson(null);
      } finally {
        setParsingCv(false);
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let validationError = "";
    if (!formData.email || !formData.password || !formData.fullName) {
      validationError = "Please fill in all required fields.";
    } else if (role === 'candidate' && !cvJson) {
      validationError = "Please upload and parse your CV to sign up as a candidate.";
    }

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    const payload: { [key: string]: any } = {
      user_create: {
        full_name: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: role,
      },
    };

    if (role === 'candidate' && cvJson) {
      payload.cv_json = cvJson;
    }

    try {
      const response = await fetch("http://localhost:8000/users/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error((await response.json()).detail);
      
      const loginResponse = await fetch("http://localhost:8000/users/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: formData.email, password: formData.password })
      });
      if (!loginResponse.ok) throw new Error("Signup successful, but auto-login failed.");

      const userProfile = await loginResponse.json();
      localStorage.setItem("user", JSON.stringify(userProfile));
      // Store cv_json in local storage if available
      if (userProfile.cv_json) {
        localStorage.setItem("cv_json", JSON.stringify(userProfile.cv_json));
      }
      router.push(role === 'candidate' ? "/candidate/dashboard" : "/recruiter/dashboard");

    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <AlertCircle size={20} className="text-destructive flex-shrink-0" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">Full Name</label>
          <Input type="text" name="fullName" placeholder="John Doe" value={formData.fullName} onChange={(e) => setFormData(prev => ({...prev, fullName: e.target.value}))} required />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Email</label>
          <Input type="email" name="email" placeholder="you@example.com" value={formData.email} onChange={(e) => setFormData(prev => ({...prev, email: e.target.value}))} required />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Password</label>
          <Input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={(e) => setFormData(prev => ({...prev, password: e.target.value}))} required />
        </div>

        {role === 'candidate' && (
          <div>
            <label className="block text-sm font-medium mb-2">Upload CV (PDF)</label>
            <label htmlFor="cv-upload" className="flex items-center gap-2 p-2 border rounded-lg cursor-pointer hover:bg-secondary">
              <Upload size={20} className="text-muted-foreground"/>
              <span>
                {parsingCv
                  ? "Parsing CV..."
                  : cvFile
                  ? cvFile.name + (cvJson ? " (Parsed)" : " (Error)")
                  : "Choose a file"}
              </span>
            </label>
            <input id="cv-upload" type="file" accept=".pdf" onChange={handleFileChange} className="hidden" disabled={parsingCv}/>
          </div>
        )}
        <Button type="submit" disabled={loading || parsingCv} className="w-full !mt-6">{loading ? "Signing up..." : "Sign up"}</Button>
        <p className="text-center text-sm">Already have an account? <Link href="/login" className="text-primary">Sign in</Link></p>
      </form>
    </Card>
  );
}