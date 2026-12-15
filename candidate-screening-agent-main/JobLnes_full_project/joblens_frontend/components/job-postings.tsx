"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation' // Import useRouter
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from "@/components/ui/badge"

import { Input } from '@/components/ui/input';

// Helper to truncate text
const truncateWords = (text: string, numWords: number) => {
  if (!text) return '';
  const words = text.split(' ');
  if (words.length <= numWords) {
    return text;
  }
  return words.slice(0, numWords).join(' ') + '...';
};

interface Job {
  _id: string;
  title: string;
  location: string;
  description: string;
  experienceLevel: string;
  workType: string;
  salary: string;
}

export default function JobPostings() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', location: '' });

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const response = await fetch(`http://localhost:8000/jobs/`);
        if (!response.ok) {
          throw new Error('Failed to fetch job offers.');
        }
        const data = await response.json();
        setJobs(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchJobs();
  }, []); // Dependency array is now empty, so it only runs once on mount

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Job Opportunities</h1>
      
      {loading ? <p>Loading job offers...</p> : 
       error ? <p className="text-destructive">Error: {error}</p> : 
      (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {jobs.length > 0 ? jobs.map((job) => (
          <Card key={job._id} className="flex flex-col">
            <CardHeader>
              <CardTitle>{job.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{job.location}</p>
              <p className="mt-2">{truncateWords(job.description, 20)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="secondary">{job.experienceLevel}</Badge>
                <Badge variant="secondary">{job.workType}</Badge>
              </div>
            </CardContent>
            <CardFooter>
                <div className="flex justify-between items-center w-full">
                    <p className="text-lg font-semibold">{job.salary}</p>
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button>View Details</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{job.title}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                                <p><span className="font-semibold">Location:</span> {job.location}</p>
                                <p><span className="font-semibold">Experience Level:</span> {job.experienceLevel}</p>
                                <p><span className="font-semibold">Work Type:</span> {job.workType}</p>
                                <p><span className="font-semibold">Salary:</span> {job.salary}</p>
                                <p className="whitespace-pre-wrap"><span className="font-semibold">Description:</span> {job.description}</p>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </CardFooter>
          </Card>
        )) : <p>No job offers found.</p>}
      </div>)}
    </div>
  );
}