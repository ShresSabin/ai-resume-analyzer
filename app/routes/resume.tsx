import {useNavigate,useParams,Link} from 'react-router';
import {useEffect, useState} from "react";
import { usePuterStore } from "~/lib/puter";
import Summary from "~/components/Summary";
import ATS from "~/components/ATS";
import Details from "~/components/details";

export const meta = () => ([
    { title: "Resumind | Review"},
    { name: "description", content: "Log into your account." },
]);

const resume = () => {
    const{auth, isLoading, fs, kv}= usePuterStore();
    const{id} = useParams();
    const[imageUrl, setImageURL]= useState<string>();
    const[resumeUrl, setResumeURL]= useState<string>();
    const[feedback, setFeedback]= useState<Feedback | null>(null);
    const navigate= useNavigate();

    useEffect(() =>{
        if(!isLoading && !auth.isAuthenticated) {
            navigate(`/auth?next=${encodeURIComponent(`/resume/${id}`)}`);
        }
    }, [auth.isAuthenticated, id, isLoading, navigate])


    useEffect(()=>{
        if (!auth.isAuthenticated || !id) return;
        let resumeUrl: string | undefined;
        let imageUrl: string | undefined;
        const loadResume=async()=>{
            const resume =await kv.get(`resume:${id}`);
                if(!resume) return;

                const data= JSON.parse(resume);

                const resumeBlob= await fs.read(data.resumePath);
                if(!resumeBlob) return;

                const pdfBlob = new Blob([resumeBlob], {type: 'application/pdf'});
                resumeUrl=URL.createObjectURL(pdfBlob);
                setResumeURL(resumeUrl);

                const imageBlob= await fs.read(data.imagePath);
                if(!imageBlob) return;
                imageUrl=URL.createObjectURL(imageBlob);
                setImageURL(imageUrl);

                setFeedback(data.feedback);
            }
            loadResume();
        return () => {
            if (resumeUrl) URL.revokeObjectURL(resumeUrl);
            if (imageUrl) URL.revokeObjectURL(imageUrl);
        };
    },[auth.isAuthenticated, fs, id, kv])

    return (
        <main className='pt-0'>
            <nav className="resume-nav">
                <Link to="/" className="back-button">
                    <img src="/icons/back.svg" alt="Back" className="w-2.5 h-2.5" />
                    <span className="text-gray-800 text-sm font- semibold">
                        Back to Homepage</span>
                </Link>
            </nav>
            <div className="flex flex-row w-full max-lg:flex-col-reverse ">
                <section className="feedback-section bg-[url('/images/bg-small.svg')] bg-cover h-[100vh] sticky top-0 items-center justify-center">
                    {imageUrl && resumeUrl &&(
                        <div className="animate-in fade-in duration-1000 gradient-bordder max-sm:m-0 h-[90%] max-wxl:h-fit w-fit">
                            <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                                <img
                                src={imageUrl}
                                className="w-full h-full object contain rounded-2xl"
                                title="resume"
                                />
                            </a>
                        </div>
                    )}
                </section> 
                <section className="feedback-section">
                    <h2 className="text-4xl !text-black font-bold">Resume Review</h2>
                    {feedback ?(
                        <div className="flex flex-col gap-8 animate-in duration-1000">
                            <Summary feedback={feedback}/>
                            <ATS score={feedback.ATS.score || 0} suggestions={feedback.ATS.tips || []}/>
                            <Details feedback={feedback}/>
                        </div>
                    ):(
                        <img src="/images/resume-scan-2.gif" className="w-full" />

                    )}
                </section>
            </div>
        </main>
    
    )
}

export default resume;
