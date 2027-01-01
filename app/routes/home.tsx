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
  const { auth, isLoading, fs, kv } = usePuterStore();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [isLoadingResumes, setIsLoadingResumes] = useState(true);
  const [isClearing, setIsClearing] = useState(false);
  const [clearStatus, setClearStatus] = useState("");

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

  const clearMyData = async () => {
    if (!window.confirm("Delete all resume records, PDF files, and preview images from your Puter account?")) {
      return;
    }

    setIsClearing(true);
    setClearStatus("");
    const failures: string[] = [];
    let deletedRecords = 0;

    try {
      const keys = await kv.list("resume:*", false);
      if (!keys) throw new Error("Could not list your resume records.");

      for (const key of keys) {
        if (typeof key !== "string") {
          failures.push("A resume record key had an unexpected format.");
          continue;
        }

        let storedValue: string | null | undefined = undefined;
        try {
          storedValue = await kv.get(key);
        } catch {
          failures.push(`Could not read resume record: ${key}`);
        }
        if (storedValue) {
          try {
            const parsed = JSON.parse(storedValue) as {
              resumePath?: unknown;
              imagePath?: unknown;
            };
            const paths = [parsed.resumePath, parsed.imagePath].filter(
              (path): path is string => typeof path === "string"
            );

            for (const path of paths) {
              try {
                await fs.delete(path);
              } catch {
                const fileName = path.split("/").pop();
                try {
                  if (!fileName) throw new Error("Missing file name.");
                  await fs.delete(`./${fileName}`);
                } catch {
                  failures.push(`Could not delete file: ${path}`);
                }
              }
            }
          } catch {
            failures.push(`Could not read resume record: ${key}`);
          }
        }

        try {
          await kv.delete(key);
          deletedRecords += 1;
        } catch {
          failures.push(`Could not delete resume record: ${key}`);
        }
      }

      let appFiles;
      try {
        appFiles = await fs.readDir("./");
      } catch {
        failures.push("Could not list app files.");
      }

      for (const item of appFiles ?? []) {
        if (/^cv(?: \(\d+\))?\.(pdf|png)$/i.test(item.name)) {
          try {
            await fs.delete(`./${item.name}`);
          } catch {
            failures.push(`Could not delete file: ${item.name}`);
          }
        }
      }

      setResumes([]);
      setClearStatus(
        failures.length
          ? `Deleted ${deletedRecords} resume record(s), but ${failures.length} item(s) could not be removed: ${failures.join(" ")}`
          : `Deleted ${deletedRecords} resume record(s) and their uploaded files.`
      );
    } catch (error) {
      setClearStatus(
        error instanceof Error
          ? `Clear failed: ${error.message}`
          : "Clear failed: An unknown error occurred."
      );
    } finally {
      setIsClearing(false);
    }
  };
  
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
    {auth.isAuthenticated && (
      <div className="flex flex-col items-center gap-3 mt-8">
        <button
          className="primary-button"
          type="button"
          onClick={clearMyData}
          disabled={isClearing}
        >
          {isClearing ? "Clearing your data..." : "Clear My Data"}
        </button>
        {clearStatus && <p role="status">{clearStatus}</p>}
      </div>
    )}
  </section>
  </main>
}
