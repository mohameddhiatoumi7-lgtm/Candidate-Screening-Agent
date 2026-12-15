"use client";

import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";

interface JobApplication {
  _id: string;
  candidate_id: string;
  full_name: string;
  cv_path: string | null;
  job_offer: any;
  cv_json: any;
  motivation_text: string;
  created_at: string;
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await fetch('http://41.225.2.218:8000/app1/job-applications');
        if (!response.ok) {
          throw new Error('Failed to fetch applications');
        }
        const data = await response.json();
        setApplications(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg">Loading applications...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Job Applications</h1>
        <p className="text-gray-500">Total: {applications.length} applications</p>
      </div>

      <div className="grid gap-6">
        {applications.map((application) => (
          <Card key={application._id} className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-semibold mb-2">{application.full_name}</h2>
                <p className="text-gray-500 mb-4">
                  Applied on: {format(new Date(application.created_at), 'PPP')}
                </p>
                <div className="prose max-w-none">
                  <h3 className="text-lg font-medium mb-2">Motivation</h3>
                  <p className="text-gray-700 whitespace-pre-line">
                    {application.motivation_text?.substring(0, 200)}
                    {application.motivation_text?.length > 200 ? '...' : ''}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                {application.cv_path && (
                  <a
                    href={application.cv_path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    View CV
                  </a>
                )}
                <button
                  onClick={() => window.location.href = `/recruiter/applications/${application._id}`}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                >
                  View Details
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}