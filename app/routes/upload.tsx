import FileUploader from "~/components/FileUploader";
import { useEffect, useState, type SubmitEvent } from "react";
import Navbar from "~/components/Navbar";
import {useNavigate} from 'react-router';
import {usePuterStore} from "~/lib/puter";
import {convertPdfToImage} from "~/lib/pdf2image";
import {generateUUID} from "~/lib/utils";
import {AIResponseFormat, prepareInstructions} from "../../constants";

const getErrorMessage = (error: unknown): string => {
    if (error === null) return 'The service returned a null error.';
    if (error instanceof Error) return error.message;
    if (typeof error === 'string') return error;
    if (typeof error === 'number' || typeof error === 'boolean') return String(error);
    if (error && typeof error === 'object') {
        const value = error as {
            message?: unknown;
            error?: unknown;
            status?: unknown;
            statusText?: unknown;
            code?: unknown;
            description?: unknown;
            details?: unknown;
            reason?: unknown;
            type?: unknown;
        };
        if (typeof value.message === 'string') return value.message;
        if (typeof value.error === 'string') return value.error;
        if (value.error && typeof value.error === 'object') {
            const nestedError = value.error as {message?: unknown};
            if (typeof nestedError.message === 'string') return nestedError.message;
        }
        if (typeof value.statusText === 'string') return value.statusText;
        if (typeof value.status === 'number') return `Request failed with status ${value.status}.`;
        for (const field of [value.code, value.description, value.details, value.reason, value.type]) {
            if (typeof field === 'string') return field;
        }
        try {
            const serialized = JSON.stringify(error);
            if (serialized && serialized !== '{}') return serialized;
            if (serialized === '{}') return 'The service returned an empty error object.';
        } catch {
            return 'The service returned an unreadable error object.';
        }
    }
    return error === undefined
        ? 'The service returned no error details.'
        : 'Analysis failed. Please try again.';
};

const Upload = () => {
    const{auth, isLoading, fs, ai, kv}=usePuterStore();
    const navigate= useNavigate();
    const [isProcessing, setIsProcessing] = useState(false);
    const[statusText, setStatusText] =useState('');
    const[file, setFile]= useState<File | null>(null);
    const [errors, setErrors] = useState({
        companyName: '',
        jobTitle: '',
        jobDescription: '',
        file: '',
    });

    useEffect(() => {
        if (!isLoading && !auth.isAuthenticated) {
            navigate('/auth?next=/upload');
        }
    }, [auth.isAuthenticated, isLoading, navigate]);

    const handleFileSelect=(file: File | null) => {
        setFile(file);
        if (file) setErrors((current) => ({...current, file: ''}));
    }

    const handleAnalyze = async({companyName, jobTitle, jobDescription, file}:{ companyName:string, jobTitle:string, jobDescription: string, file:File})=>{
        const timeout = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Analysis timed out. Please try again.')), 180000)
        );

        const analyze = async () => {
            setStatusText("Uploading the file...");
            const uploadedFile= await fs.upload([file]);
            if(!uploadedFile) throw new Error('Failed to upload file.');

            setStatusText('Converting to image...')
            const imageFile = await convertPdfToImage(file);
            if(!imageFile.file) throw new Error(imageFile.error || 'Failed to convert PDF to image.');

            setStatusText('Uploading the image...');
            const uploadedImage= await fs.upload([imageFile.file]);
            if(!uploadedImage) throw new Error('Failed to upload image.');

            setStatusText('Preparing data...');
            const uuid= generateUUID();
            const data= {
                id: uuid,
                resumePath: uploadedFile.path,
                imagePath: uploadedImage.path,
                companyName, jobTitle, jobDescription,
                feedback: '',
            }
            await kv.set(`resume:${uuid}`,JSON.stringify(data));
            setStatusText('Analyzing...');
            const feedback = await ai.feedback(
                uploadedFile.path,
                prepareInstructions({jobTitle, jobDescription, AIResponseFormat})
            )
            if(!feedback) throw new Error('Failed to analyze resume.');

            const feedbackText= typeof feedback.message.content === 'string'
                ? feedback.message.content
                : feedback.message.content[0]?.text;
            if(!feedbackText) throw new Error('The analysis returned an empty response.');

            const cleanedFeedback = feedbackText
                .replace(/^```(?:json)?\s*/i, '')
                .replace(/\s*```$/i, '')
                .trim();
            data.feedback=JSON.parse(cleanedFeedback);
            await kv.set(`resume:${uuid}`, JSON.stringify(data));
            setStatusText('Analysis complete, redirecting...');
            navigate(`/resume/${uuid}`);
        };

        await Promise.race([analyze(), timeout]);
    }

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form=e.currentTarget;
    const formData=new FormData(form);
            const companyName=(formData.get('company-name') as string)?.trim() || '';
            const jobTitle=(formData.get('job-title') as string)?.trim() || '';
            const jobDescription=(formData.get('job-description') as string)?.trim() || '';
            const nextErrors = {
                companyName: companyName ? '' : 'Company name is required.',
                jobTitle: jobTitle ? '' : 'Job title is required.',
                jobDescription: jobDescription ? '' : 'Job description is required.',
                file: file ? '' : 'Please upload your resume PDF.',
            };
            setErrors(nextErrors);

            if (Object.values(nextErrors).some(Boolean)) {
                const firstInvalid = !companyName ? 'company-name'
                    : !jobTitle ? 'job-title'
                    : !jobDescription ? 'job-description'
                    : 'Uploader';
                document.getElementById(firstInvalid)?.focus();
                return;
            }

            setIsProcessing(true);
            try {
                await handleAnalyze({companyName, jobTitle, jobDescription, file: file!});
            } catch (error) {
                    const message = getErrorMessage(error);
                    const stage = statusText || 'analysis';
                    setStatusText(`Error: ${stage}: ${message}`);
                setIsProcessing(false);
            }
};
    return (
        <main className="bg-[url('/images/bg-main.svg')] bg-cover">
            <Navbar/>

            <section className="main-section">
                <div className="page-heading py-16">
                    <h1>Smart feedback for your dream job.</h1>
                    {isProcessing?(
                        <>
                        <h2>{statusText}</h2>
                        <img src="/images/resume-scan.gif" className="w-full"/>
                        </>
                    ):(
                        <h2>
                            {statusText.startsWith('Error:')
                                ? statusText
                                : 'Drop your resume for an ATS score and improvement tips.'}
                        </h2>
                    )}
                    {!isProcessing &&(
                        <form id="upload-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 mt-8">
                            <div className="form-div"> 
                                <label htmlFor="company-name">Company Name</label>
                                    <input type="text" name="company-name" placeholder="Company Name" id="company-name"
                                        aria-invalid={!!errors.companyName} aria-describedby="company-name-error"
                                        onChange={() => setErrors((current) => ({...current, companyName: ''}))}/>
                                    {errors.companyName && <p id="company-name-error" role="alert" className="text-sm text-red-600">{errors.companyName}</p>}
                                        </div>
                                        <div className="form-div"> 
                                            <label htmlFor="job-title">Job-Title</label>
                                                <input type="text" name="job-title" placeholder="Job Title" id="job-title"
                                                    aria-invalid={!!errors.jobTitle} aria-describedby="job-title-error"
                                                    onChange={() => setErrors((current) => ({...current, jobTitle: ''}))}/>
                                                {errors.jobTitle && <p id="job-title-error" role="alert" className="text-sm text-red-600">{errors.jobTitle}</p>}
                                        </div>
                                        <div className="form-div"> 
                                            <label htmlFor="job-description">Job-Description</label>
                                                <textarea rows={5} name="job-description" placeholder="Job Description" id="job-description"
                                                    aria-invalid={!!errors.jobDescription} aria-describedby="job-description-error"
                                                    onChange={() => setErrors((current) => ({...current, jobDescription: ''}))}/>
                                                {errors.jobDescription && <p id="job-description-error" role="alert" className="text-sm text-red-600">{errors.jobDescription}</p>}
                                        </div>  
                                        <div className="form-div"> 
                                            <label htmlFor="Uploader">Upload Resume</label>
                                                <FileUploader onFileSelect={handleFileSelect} error={errors.file}/>
                                        </div> 
                                        <button className="primary-button" type="submit">
                                            Analyze Resume
                                            </button>
                        </form>
                    )}
                </div>
            </section>
    </main>
    )
}

export default Upload;
