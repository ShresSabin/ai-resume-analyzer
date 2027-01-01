import {useCallback, useEffect, useState, type MouseEvent} from "react";
import {useDropzone, type FileRejection} from "react-dropzone";
import {formatSize} from "~/lib/utils";


interface FileUploaderProps{
    onFileSelect?: (file: File | null)=>void;
    error?: string;
}

const FileUploader = ({onFileSelect, error: externalError}: FileUploaderProps) => {
    const [mounted, setMounted] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);

    const onDrop = useCallback((acceptedFiles: File[], fileRejections: FileRejection[]) => {
        if (fileRejections.length > 0) {
            const messages = [...new Set(fileRejections.flatMap(({errors}) =>
                errors.map(({message}) => message)
            ))];
            setError(messages.join(" "));
            return;
        }

        const selectedFile = acceptedFiles[0] || null;
        setFile(selectedFile);
        setError(null);
        onFileSelect?.(selectedFile);
    }, [onFileSelect]);

    const {getRootProps, getInputProps, isDragActive} = useDropzone({
        onDrop,
        multiple:false,
        accept: {'application/pdf': ['.pdf']},
        maxSize: 20* 1024* 1024,
    });

    const handleRemove = (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setFile(null);
        setError(null);
        onFileSelect?.(null);
    };

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;
    const displayError = error || externalError;
    
    return (
    <div className="w-full gradient-border">
        <div {...getRootProps({id: 'Uploader'})}>
        <input {...getInputProps()} />
        <div className="space-y-4 cursor-pointer">
            <div className="mx-auto w-16 h-16 flex items-center justify-center">
                <img src="/icons/info.svg" alt="upload" className="size-20"/>
            </div>
            {file ?(
                <div className="mx-auto flex max-w-md items-center gap-3 rounded-lg bg-white p-3 text-left shadow-sm">
                    <img src="/images/pdf.png" alt="PDF" className="size-10 shrink-0"/>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-base font-medium text-gray-700" title={file.name}>
                            {file.name}
                        </p>
                        <p className="text-sm text-gray-500">{formatSize(file.size)}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleRemove}
                        className="shrink-0 cursor-pointer"
                        aria-label={`Remove ${file.name}`}
                    >
                        <img src="/icons/cross.svg" alt="" className="size-5"/>
                    </button>
                </div>
            ):(
                <div>
                    <p className="text-lg text-gray-500">
                        <span className="font-semibold">
                            Click to upload
                        </span>or drag and drop
                    </p>
                    <p className="text-lg text-gray-500">PDF (max 20 MB)</p>
                </div>
            )}
            {displayError && (
                <p role="alert" className="text-sm text-red-600">{displayError}</p>
            )}
        </div>
    </div>
    </div>
    )
}

export default FileUploader;