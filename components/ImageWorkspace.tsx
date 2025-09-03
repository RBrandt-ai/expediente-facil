import React from 'react';
import { ImageObject } from '../types';
import ImageUploader from './ImageUploader';
import ImageCard from './ImageCard';

interface ImageWorkspaceProps {
    images: ImageObject[];
    onUpload: (files: FileList) => void;
    onEdit: (image: ImageObject) => void;
    onDelete: (id: string) => void;
    onUpdate: (image: ImageObject) => void;
    onMove: (dragIndex: number, hoverIndex: number) => void;
}

const ImageWorkspace: React.FC<ImageWorkspaceProps> = ({ images, onUpload, onEdit, onDelete, onUpdate, onMove }) => {
    return (
        <div className="glass-card p-4 rounded-xl h-full flex flex-col">
            <ImageUploader onUpload={onUpload} />
            
            <div className="mt-4 flex-grow overflow-y-auto pr-2">
                {images.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4">
                        {images.map((img, index) => (
                            <ImageCard
                                key={img.id}
                                image={img}
                                index={index}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onUpdate={onUpdate}
                                onMove={onMove}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 border-2 border-dashed border-white/20 rounded-lg h-full flex flex-col justify-center items-center">
                        <p className="text-gray-400">Sube imágenes para comenzar</p>
                        <p className="text-sm text-gray-500">Puedes reordenarlas arrastrándolas.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageWorkspace;
