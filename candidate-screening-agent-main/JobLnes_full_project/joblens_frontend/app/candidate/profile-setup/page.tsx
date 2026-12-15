"use client";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSearchParams } from "next/navigation";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Terminal } from "lucide-react";

export default function ProfileSetupPage() {
  const [cvJson, setCvJson] = useState<any | null>(null);
  const [user, setUser] = useState<any | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const searchParams = useSearchParams();
  const cvError = searchParams.get("error") === "cv_required";

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedCv = localStorage.getItem("cv_json");
      const storedUser = localStorage.getItem("user");
      if (storedCv) {
        try { setCvJson(JSON.parse(storedCv)); } catch { setCvJson(null); }
      }
      if (storedUser) {
        try { setUser(JSON.parse(storedUser)); } catch { setUser(null); }
      }
    }
  }, []);

  const handleChange = (field: string, value: string) => {
    setCvJson((prev: any) => ({
      ...prev,
      personal_info: { ...prev.personal_info, [field]: value || "" },
    }));
  };

  const handleArrayChange = (section: string, index: number, key: string, value: string) => {
    setCvJson((prev: any) => {
      const newArray = prev[section]?.map((item: any, idx: number) =>
        idx === index ? { ...item, [key]: value || "" } : item
      ) || [];
      return { ...prev, [section]: newArray };
    });
  };

  const handleSkillChange = (index: number, value: string) => {
    setCvJson((prev: any) => {
      const newSkills = [...(prev.skills || [])];
      newSkills[index] = value || "";
      return { ...prev, skills: newSkills };
    });
  };

  const handleUpdateProfile = async () => {
    if (!user?._id) { alert("Aucun utilisateur trouvé."); return; }
    setIsSaving(true);
    try {
      const res = await fetch(`http://localhost:8000/users/${user._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv_json: cvJson }),
      });
      if (!res.ok) throw new Error("Erreur lors de la mise à jour du profil.");
      const updatedUser = await res.json();
      localStorage.setItem("user", JSON.stringify(updatedUser));
      alert("✅ Profil mis à jour !");
    } catch (err: any) {
      alert("❌ " + err.message);
    } finally { setIsSaving(false); }
  };

  if (!cvJson) {
    return (
      <div className="w-full max-w-2xl mx-auto mt-12">
        <Card className="p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Aucun CV trouvé</h2>
          <p className="text-muted-foreground mb-4">
            Veuillez d'abord uploader votre CV pour voir votre profil ici.
          </p>
        </Card>
      </div>
    );
  }

  const { personal_info, education, experience, skills, certifications, languages, projects } = cvJson;

  return (
    <div className="container mx-auto py-12">
      {cvError && (
        <Alert variant="destructive" className="mb-8 max-w-lg mx-auto">
          <Terminal className="h-4 w-4" />
          <AlertTitle>CV Required</AlertTitle>
          <AlertDescription>
            You must upload and save your profile before applying for a job.
          </AlertDescription>
        </Alert>
      )}

      <div className="w-full max-w-4xl mx-auto space-y-8 mt-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold">Mon Profil</h2>
          <p className="text-muted-foreground">Vous pouvez modifier vos informations personnelles et les enregistrer.</p>
        </div>

        {/* Informations personnelles */}
        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4">Informations personnelles</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {["name","email","phone","address","linkedin","github"].map(field => (
              <div key={field}>
                <Label className="font-bold">{field.charAt(0).toUpperCase()+field.slice(1)}</Label>
                <Input value={personal_info?.[field]||""} onChange={(e)=>handleChange(field,e.target.value)} />
              </div>
            ))}
          </div>
        </Card>

        {/* Expérience */}
        {experience?.length>0 && (
          <Card className="p-6">
            <h3 className="text-xl font-bold mb-4">Expérience</h3>
            <div className="space-y-4">
              {experience.map((exp: any, idx:number)=>(
                <div key={idx} className="p-4 border rounded-lg grid gap-2">
                  {["title","company","location","start_date","end_date","responsibilities"].map(key=>(
                    key==="responsibilities"?
                    <Textarea key={key} value={exp[key]||""} onChange={e=>handleArrayChange("experience",idx,key,e.target.value)} />:
                    <Input key={key} value={exp[key]||""} onChange={e=>handleArrayChange("experience",idx,key,e.target.value)} className="font-bold"/>
                  ))}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Formation */}
        {education?.length>0 && (
          <Card className="p-6">
            <h3 className="text-xl font-bold mb-4">Formation</h3>
            <div className="space-y-4">
              {education.map((edu:any,idx:number)=>(
                <div key={idx} className="p-4 border rounded-lg grid gap-2">
                  {["degree","school","start_year","end_year","details"].map(key=>(
                    key==="details"?
                    <Textarea key={key} value={edu[key]||""} onChange={e=>handleArrayChange("education",idx,key,e.target.value)} />:
                    <Input key={key} value={edu[key]||""} onChange={e=>handleArrayChange("education",idx,key,e.target.value)} className="font-bold"/>
                  ))}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Compétences */}
        {skills?.length>0 && (
          <Card className="p-6">
            <h3 className="text-xl font-bold mb-4">Compétences</h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill:string|null,idx:number)=>(
                <Input key={idx} value={skill||""} onChange={e=>handleSkillChange(idx,e.target.value)} className="w-auto flex-shrink"/>
              ))}
            </div>
          </Card>
        )}

        {/* Certifications */}
        {certifications?.length>0 && (
          <Card className="p-6">
            <h3 className="text-xl font-bold mb-4">Certifications</h3>
            <div className="space-y-2">
              {certifications.map((cert:any,idx:number)=>(
                <div key={idx} className="flex flex-wrap gap-2">
                  {["name","description","technologies"].map(key=>(
                    <Input key={key} value={cert[key]??""} onChange={e=>handleArrayChange("certifications",idx,key,e.target.value)} className="w-auto flex-shrink"/>
                  ))}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Langues */}
        {languages?.length>0 && (
          <Card className="p-6">
            <h3 className="text-xl font-bold mb-4">Langues</h3>
            <div className="space-y-2">
              {languages.map((lang:any,idx:number)=>(
                <div key={idx} className="flex flex-wrap gap-2">
                  {["language","level"].map(key=>(
                    <Input key={key} value={lang[key]??""} onChange={e=>handleArrayChange("languages",idx,key,e.target.value)} className="w-auto flex-shrink"/>
                  ))}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Projets */}
        {projects?.length>0 && (
          <Card className="p-6">
            <h3 className="text-xl font-bold mb-4">Projets</h3>
            <div className="space-y-4">
              {projects.map((proj:any,idx:number)=>(
                <div key={idx} className="p-4 border rounded-lg grid gap-2">
                  {["name","description","technologies"].map(key=>(
                    key==="description"?
                    <Textarea key={key} value={proj[key]??""} onChange={e=>handleArrayChange("projects",idx,key,e.target.value)} />:
                    <Input key={key} value={proj[key]??""} onChange={e=>handleArrayChange("projects",idx,key,e.target.value)} className="font-bold"/>
                  ))}
                </div>
              ))}
            </div>
          </Card>
        )}

        <div className="mt-6 flex justify-end">
          <Button onClick={handleUpdateProfile} disabled={isSaving}>
            {isSaving ? "Enregistrement..." : "💾 Mettre à jour le profil"}
          </Button>
        </div>
      </div>
    </div>
  );
}
