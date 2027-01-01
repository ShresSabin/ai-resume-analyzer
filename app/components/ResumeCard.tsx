import { useEffect, useState } from "react";
import { Link } from "react-router";
import ScoreCircle from "~/components/ScoreCircle"
import { usePuterStore } from "~/lib/puter";

const ResumeCard = ({ resume }: { resume?: Resume }) => {
    const { fs } = usePuterStore();
    const [imageUrl, setImageUrl] = useState<string>();
    const imagePath = resume?.imagePath;

    useEffect(() => {
        if (!imagePath) return;
        let cancelled = false;
        let objectUrl: string | undefined;

        const loadImage = async () => {
            const blob = await fs.read(imagePath);
            if (!blob || cancelled) return;

            objectUrl = URL.createObjectURL(blob);
            setImageUrl(objectUrl);
        };

        loadImage();

        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [fs, imagePath]);

    if (!resume) {
        return null;
    }
    const { id, companyName, jobTitle, feedback } = resume;

    return (
        <Link to={`/resume/${id}`} className="resume-card animate-in fasde-in duration-1000">
            <div className="resume-card-header">
                <div className="flex flex-col gap-2">
                <h2 className="!text-black font-bold break-words">{companyName}</h2>
                <h3 className="text-lg break-words text-gray-500">{jobTitle}</h3>
            </div>
            <div className="flex-shrinking-0">
                <ScoreCircle score={feedback.overallScore}/>

            </div>
            </div>
            <div className="gardient-border animate-in fade-in duration-1000">
                <div className="w-full h-full">
                    <img 
                    src={imageUrl || imagePath}
                    alt="resume"
                    className="w-full h-[350px] max-sm:h-[200px] object-cover object-top"
                    />
                </div>
            </div>
        </Link> 
    );
};

export default ResumeCard;