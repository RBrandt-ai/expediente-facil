import React from 'react';
import { ImageObject } from '../types';
import ImageCard from './ImageCard';

interface ImageDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    images: ImageObject[];
    onEdit: (image: ImageObject) => void;
    onDelete: (id: string) => void;
    onUpdate: (image: ImageObject) => void;
    onMove: (dragIndex: number, hoverIndex: number) => void;
}

const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;

const ImageDrawer: React.FC<ImageDrawerProps> = ({ isOpen, onClose, images, onEdit, onDelete, onUpdate, onMove }) => {
    return (
        <>
            <div 
                className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-30 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
                onClick={onClose}
                aria-hidden={!isOpen}
            ></div>
            <div 
                className={`fixed bottom-0 left-0 right-0 glass-card rounded-t-2xl shadow-2xl z-40 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-y-0' : 'translate-y-full'} h-2/3 md:h-1/2 flex flex-col`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="gallery-title"
                style={{ visibility: isOpen ? 'visible' : 'hidden' }}
            >
                <header className="flex items-center justify-between p-4 border-b border-white/10">
                    <h2 id="gallery-title" className="text-xl font-bold accent-text">Galería de Imágenes</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10" aria-label="Cerrar galería">
                        <CloseIcon />
                    </button>
                </header>
                <div className="flex-grow overflow-y-auto p-4">
                    {images.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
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
                            <p className="text-sm text-gray-500">Puedes reordenarlas arrastrándolas aquí.</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default ImageDrawer;
