import type { Route } from "./+types/home";
import { useEffect, useState } from "react";
import Navbar from "~/components/Navbar";
import ResumeCard from "~/components/ResumeCard";
import { useNavigate } from "react-router";
import{usePuterStore} from "~/lib/puter";


export function meta({}: Route.MetaArgs) {
  return [
    { title: "Resumind" },
    { name: "description", content: "Smart feedback for jobs!" },
  ];
}

export default function Home() {
  const { auth, isLoading, kv } = usePuterStore();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [isLoadingResumes, setIsLoadingResumes] = useState(true);

  useEffect(() => {
    if (!isLoading && !auth.isAuthenticated) {
      navigate('/auth?next=/');
      return;
    }

    if (!auth.isAuthenticated) return;

    const loadResumes = async () => {
      setIsLoadingResumes(true);
      const items = await kv.list('resume:*', true);
      const loadedResumes: Resume[] = [];

      if (items) {
        for (const item of items) {
          let value: string | undefined;
          let key: string | undefined;

          if (typeof item === 'string') {
            value = item;
          } else {
            key = item.key;
            value = item.value;
          }

          try {
            const parsed = JSON.parse(value);
            if (!parsed || !parsed.feedback || typeof parsed.feedback !== 'object') continue;
            const resumeId = parsed.id || key?.replace('resume:', '');
            if (!resumeId) continue;

            loadedResumes.push({
              id: resumeId,
              companyName: parsed.companyName,
              jobTitle: parsed.jobTitle,
              imagePath: parsed.imagePath,
              resumePath: parsed.resumePath,
              feedback: parsed.feedback,
            });
          } catch {
            if (key) {
              const storedValue = await kv.get(key);
              if (!storedValue) continue;

              try {
                const parsed = JSON.parse(storedValue);
                if (!parsed || !parsed.feedback || typeof parsed.feedback !== 'object') continue;
                const resumeId = parsed.id || key.replace('resume:', '');
                if (!resumeId) continue;

                loadedResumes.push({
                  id: resumeId,
                  companyName: parsed.companyName,
                  jobTitle: parsed.jobTitle,
                  imagePath: parsed.imagePath,
                  resumePath: parsed.resumePath,
                  feedback: parsed.feedback,
                });
              } catch {
                continue;
              }
            }
          }
        }
      }

      setResumes(loadedResumes);
      setIsLoadingResumes(false);
    };

    loadResumes();
  }, [auth.isAuthenticated, isLoading, kv, navigate]);

      
  
  return <main className="bg-[url('/images/bg-main.svg')] bg-cover">
    <Navbar/>
    <section className="main-section">
      <div className="page-heading py-16">
        <h1>
          Track Your Applications & Resume Ratings.</h1>
        <h2>Review your submissions and check AI-powered Feedback.</h2>
      </div>

    {isLoadingResumes ? (
      <h2>Loading your resumes...</h2>
    ) : resumes.length > 0 ? (
      <div className="resumes-section">
        {resumes.map((resume) => (
          <ResumeCard key={resume.id} resume={resume}/>
        ))}
      </div>
    ) : (
      <h2>No resumes uploaded yet.</h2>
    )}
  </section>
  </main>
}
