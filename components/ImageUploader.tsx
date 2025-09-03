import React, { useRef } from 'react';

interface ImageUploaderProps {
    onUpload: (files: FileList) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onUpload }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            onUpload(e.target.files);
        }
        e.target.value = ''; // Reset input to allow re-uploading the same file
    };
    
    const handleClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div>
            <input
                type="file"
                multiple
                accept="image/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
            />
            <button
                onClick={handleClick}
                className="w-full btn-primary font-bold py-3 px-4 rounded-lg transition duration-200 border-2 border-transparent accent-hover"
            >
                Subir Imágenes
            </button>
        </div>
    );
};

export default ImageUploader;