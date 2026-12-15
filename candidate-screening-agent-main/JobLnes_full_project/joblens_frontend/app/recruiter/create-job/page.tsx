"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

export default function CreateJobOfferPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    description: '',
    experienceLevel: '',
    workType: '',
    salary: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:8000/jobs/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'Failed to create job offer.');
      }

      // On success, redirect to the main dashboard or a success page
      router.push('/recruiter/dashboard');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-12">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Create a New Job Offer</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="title">Job Title</Label><Input id="title" name="title" value={formData.title} onChange={handleChange} required /></div>
            <div className="space-y-2"><Label htmlFor="location">Location</Label><Input id="location" name="location" value={formData.location} onChange={handleChange} required /></div>
            <div className="space-y-2"><Label htmlFor="experienceLevel">Experience Level</Label><Input id="experienceLevel" name="experienceLevel" value={formData.experienceLevel} onChange={handleChange} required /></div>
            <div className="space-y-2"><Label htmlFor="workType">Work Type</Label><Input id="workType" name="workType" value={formData.workType} onChange={handleChange} required /></div>
            <div className="space-y-2"><Label htmlFor="salary">Salary (optional)</Label><Input id="salary" name="salary" value={formData.salary} onChange={handleChange} /></div>
            <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" name="description" value={formData.description} onChange={handleChange} required className="min-h-[150px]" /></div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Creating...' : 'Create Job Offer'}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
