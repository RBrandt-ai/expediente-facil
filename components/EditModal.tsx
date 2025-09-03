import React, { useState, useEffect, useRef } from 'react';
import { ImageObject } from '../types';
import { processImageWithGemini, isGeminiAvailable } from '../services/geminiService';
import Spinner from './Spinner';

interface EditModalProps {
    image: ImageObject;
    onClose: () => void;
    onSave: (image: ImageObject) => void;
}

// Icons for AI Buttons
const IconMagic = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M9.53 2.302a.75.75 0 01.94 0l1.3 1.114a.75.75 0 00.976.043l1.385-.875a.75.75 0 01.968.86l-.52 1.441a.75.75 0 00.575.878l1.453.394a.75.75 0 01.44 1.04l-1.03 1.288a.75.75 0 00.123.988l1.135 1.25a.75.75 0 01-.735 1.182l-1.488-.284a.75.75 0 00-.86.449l-.82 1.42a.75.75 0 01-1.299 0l-.82-1.42a.75.75 0 00-.86-.449l-1.488.284a.75.75 0 01-.735-1.182l1.135-1.25a.75.75 0 00.123-.988l-1.03-1.288a.75.75 0 01.44-1.04l1.453-.394a.75.75 0 00.575-.878l-.52-1.441a.75.75 0 01.968-.86l1.385.875a.75.75 0 00.976-.043l1.3-1.114zM3.565 15.405a.75.75 0 01.968-.86l.52 1.441a.75.75 0 001.025.503l1.453-.394a.75.75 0 011.04.44l1.03 1.288a.75.75 0 00.988-.123l1.25-1.135a.75.75 0 011.182.735l-.284 1.488a.75.75 0 00.449.86l1.42.82a.75.75 0 010 1.299l-1.42.82a.75.75 0 00-.449.86l.284 1.488a.75.75 0 01-1.182.735l-1.25-1.135a.75.75 0 00-.988-.123l-1.03 1.288a.75.75 0 01-1.04.44l-1.453-.394a.75.75 0 00-1.025.503l-.52 1.441a.75.75 0 01-.968-.86l.52-1.441a.75.75 0 00-1.025-.503l-1.453.394a.75.75 0 01-1.04-.44l-1.03-1.288a.75.75 0 00-.988.123l-1.25 1.135a.75.75 0 01-1.182-.735l.284-1.488a.75.75 0 00-.449-.86l-1.42-.82a.75.75 0 010-1.299l1.42-.82a.75.75 0 00.449-.86l-.284-1.488a.75.75 0 01.735-1.182l1.25 1.135a.75.75 0 00.988.123l1.03-1.288a.75.75 0 011.04-.44l1.453.394a.75.75 0 001.025-.503l.52-1.441z" clipRule="evenodd" /></svg>;
const IconRemoveBg = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M10 2a.75.75 0 01.75.75v3.542l1.97-1.97a.75.75 0 111.06 1.06L12.52 6.5l1.26 1.26a.75.75 0 11-1.06 1.06L11.5 7.56v2.878l1.97-1.97a.75.75 0 111.06 1.06L12.52 10.7l1.26 1.26a.75.75 0 11-1.06 1.06L11.5 11.782V17a.75.75 0 01-1.5 0v-5.218l-1.26 1.26a.75.75 0 11-1.06-1.06L8.44 10.7l-1.26-1.26a.75.75 0 011.06-1.06l1.26 1.26V6.218L6.5 7.48a.75.75 0 01-1.06-1.06l1.97-1.97V2.75A.75.75 0 0110 2z" clipRule="evenodd" /></svg>;
const IconStraighten = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M12.25 3.145A.75.75 0 0113 3.75v12.5a.75.75 0 01-1.5 0V3.75a.75.75 0 01.75-.605zM7.25 3.145A.75.75 0 018 3.75v12.5a.75.75 0 01-1.5 0V3.75a.75.75 0 01.75-.605zM3.75 7a.75.75 0 000 1.5h12.5a.75.75 0 000-1.5H3.75zM3.75 12a.75.75 0 000 1.5h12.5a.75.75 0 000-1.5H3.75z" clipRule="evenodd" /></svg>;
const IconOptimize = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M11.983 1.904a.75.75 0 00-1.292-.782L3 10.25a.75.75 0 00.75.75h3.193l-3.445 6.364a.75.75 0 001.292.782L17 9.75a.75.75 0 00-.75-.75h-3.193l3.445-6.364z" /></svg>;
const IconCrop = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M18.25 5.25a.75.75 0 00-1.5 0v8.5a.25.25 0 01-.25.25H6.25a.75.75 0 000 1.5h10.25a1.75 1.75 0 001.75-1.75v-8.5z" clipRule="evenodd" /><path fillRule="evenodd" d="M1.75 14.75v-8.5a.75.75 0 00-1.5 0v8.5c0 .966.784 1.75 1.75 1.75h8.5a.75.75 0 000-1.5H1.75zm1.5-12a.25.25 0 00-.25.25v8.5a.75.75 0 001.5 0v-8.5a.25.25 0 00-.25-.25H3.5a.75.75 0 000-1.5H3.25z" clipRule="evenodd" /></svg>;
const IconRestore = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 01-9.301-2.553.75.75 0 00-1.49-.385 7 7 0 1012.29 3.321.75.75 0 00-1.5-.083z" clipRule="evenodd" /><path fillRule="evenodd" d="M5.424 8.688a.75.75 0 001.06 0l1.25-1.25V12a.75.75 0 001.5 0V7.438l1.25 1.25a.75.75 0 101.06-1.06l-2.75-2.75a.75.75 0 00-1.06 0l-2.75 2.75a.75.75 0 000 1.06z" clipRule="evenodd" /></svg>;


const CROP_HANDLE_SIZE = 12;

type ResizingHandle = 'top-left' | 'top-center' | 'top-right' | 'middle-left' | 'middle-right' | 'bottom-left' | 'bottom-center' | 'bottom-right' | 'move';

const EditModal: React.FC<EditModalProps> = ({ image, onClose, onSave }) => {
    const [editedImage, setEditedImage] = useState<ImageObject>(image);
    const [isLoading, setIsLoading] = useState(false);
    const [isCropping, setIsCropping] = useState(false);
    const [cropArea, setCropArea] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
    const [zoom, setZoom] = useState(1);
    
    // Refs for cropping logic
    const imageRef = useRef<HTMLImageElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const resizingHandleRef = useRef<ResizingHandle | null>(null);
    const dragStartRef = useRef<{ x: number; y: number; crop: typeof cropArea } | null>(null);

    const geminiEnabled = isGeminiAvailable();

    useEffect(() => {
        setEditedImage(image);
    }, [image]);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => handleCropMouseMove(e);
        const handleMouseUp = () => handleCropMouseUp();

        if (isCropping) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isCropping, handleCropMouseMove, handleCropMouseUp]);


    const handleToggleCropping = () => {
        const nextIsCropping = !isCropping;
        setIsCropping(nextIsCropping);

        if (nextIsCropping) {
            setZoom(1); // Reset zoom to 100% for accurate cropping
            // Delay crop area calculation to allow DOM to update after zoom reset
            setTimeout(() => {
                if (imageRef.current) {
                    const { width, height } = imageRef.current.getBoundingClientRect();
                    setCropArea({
                        x: width * 0.1,
                        y: height * 0.1,
                        width: width * 0.8,
                        height: height * 0.8,
                    });
                }
            }, 50); // Small delay to ensure render
        } else {
            setCropArea(null);
        }
    };
    
    const handleGeminiEdit = async (prompt: string, type: string) => {
        if (!geminiEnabled) {
             alert("Gemini API key not configured. This feature is disabled.");
             return;
        }
        setIsLoading(true);
        try {
            const imageToSend = { ...editedImage };
            if (imageToSend.src.startsWith('blob:')) {
                const response = await fetch(imageToSend.src);
                const blob = await response.blob();
                imageToSend.src = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                });
            }
            const newSrc = await processImageWithGemini(imageToSend, prompt);
            setEditedImage(prev => ({ ...prev, src: newSrc, originalSrc: newSrc }));
        } catch (error) {
            alert(`Error processing with Gemini for ${type}: ${error}`);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleAutoSet = () => {
        const prompt = "Perform a full enhancement on this document image. First, remove the background. Second, straighten the document so it's perfectly horizontal with all text aligned. Third, optimize the contrast and brightness for clarity. Finally, crop the image to the document's boundaries, leaving a consistent 10-pixel padding on all sides. The final result should be a clean, flat scan of the document.";
        handleGeminiEdit(prompt, "auto set");
    };

    const handleAutoCrop = () => {
        const prompt = "Identify the main document in the image. Crop the image to the document's boundaries, leaving a consistent padding of about 10 pixels on all sides. Do not cut off any part of the document.";
        handleGeminiEdit(prompt, "auto crop");
    };

    const handleStraighten = () => {
        const prompt = "Straighten the document in the image so it's perfectly horizontal. Ensure all text and internal images are properly aligned as if it were a flat scan.";
        handleGeminiEdit(prompt, "straighten");
    };
    
    const handleCropMouseDown = (e: React.MouseEvent<HTMLDivElement>, handle: ResizingHandle) => {
        e.preventDefault();
        e.stopPropagation();
        resizingHandleRef.current = handle;
        dragStartRef.current = { x: e.clientX, y: e.clientY, crop: cropArea };
    };

    function handleCropMouseMove(e: MouseEvent) {
        if (!resizingHandleRef.current || !dragStartRef.current || !dragStartRef.current.crop || !imageRef.current) return;

        const { x: startX, y: startY, crop: startCrop } = dragStartRef.current;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let { x, y, width, height } = startCrop;
        const imageRect = imageRef.current.getBoundingClientRect();

        const handle = resizingHandleRef.current;

        if (handle.includes('left')) {
            const newWidth = width - dx;
            if (x + dx >= 0 && newWidth > CROP_HANDLE_SIZE * 2) {
                x += dx;
                width = newWidth;
            }
        }
        if (handle.includes('right')) {
            const newWidth = width + dx;
            if (x + newWidth <= imageRect.width && newWidth > CROP_HANDLE_SIZE * 2) {
                width = newWidth;
            }
        }
        if (handle.includes('top')) {
            const newHeight = height - dy;
            if (y + dy >= 0 && newHeight > CROP_HANDLE_SIZE * 2) {
                y += dy;
                height = newHeight;
            }
        }
        if (handle.includes('bottom')) {
            const newHeight = height + dy;
            if (y + newHeight <= imageRect.height && newHeight > CROP_HANDLE_SIZE * 2) {
                height = newHeight;
            }
        }
        if (handle === 'move') {
            const newX = x + dx;
            const newY = y + dy;
            if (newX >= 0 && newX + width <= imageRect.width) x = newX;
            if (newY >= 0 && newY + height <= imageRect.height) y = newY;
        }

        // We re-set the drag start point on every move to make calculations based on the last position
        dragStartRef.current.x = e.clientX;
        dragStartRef.current.y = e.clientY;
        dragStartRef.current.crop = { x, y, width, height };

        setCropArea({ x, y, width, height });
    }

    function handleCropMouseUp() {
        resizingHandleRef.current = null;
        dragStartRef.current = null;
    }
    
    const applyCrop = () => {
        if (!cropArea || !imageRef.current) return;
        
        const img = imageRef.current;
        const canvas = document.createElement('canvas');
        
        // Since zoom is 1 during crop, img.width/height is the displayed size.
        const scaleX = img.naturalWidth / img.width;
        const scaleY = img.naturalHeight / img.height;

        const sx = cropArea.x * scaleX;
        const sy = cropArea.y * scaleY;
        const sWidth = cropArea.width * scaleX;
        const sHeight = cropArea.height * scaleY;

        canvas.width = sWidth;
        canvas.height = sHeight;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, sWidth, sHeight);
            const newSrc = canvas.toDataURL('image/png');
            setEditedImage(prev => ({ ...prev, src: newSrc, originalSrc: newSrc }));
        }

        setIsCropping(false);
        setCropArea(null);
    };

    const getCursorForHandle = (handle: ResizingHandle): string => {
        switch (handle) {
            case 'top-left':
            case 'bottom-right':
                return 'nwse-resize';
            case 'top-right':
            case 'bottom-left':
                return 'nesw-resize';
            case 'top-center':
            case 'bottom-center':
                return 'ns-resize';
            case 'middle-left':
            case 'middle-right':
                return 'ew-resize';
            case 'move':
                return 'move';
            default:
                return 'default';
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="glass-card rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col md:flex-row overflow-hidden">
                <div ref={containerRef} className="md:w-2/3 p-4 flex items-center justify-center bg-black/20 relative overflow-auto">
                    {isLoading && (
                        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-30">
                           <Spinner />
                           <p className="text-white mt-2">Procesando con IA...</p>
                        </div>
                    )}
                    <div className="relative inline-block">
                        <img 
                            ref={imageRef} 
                            src={editedImage.src} 
                            alt="Preview" 
                            className="object-contain rounded-md"
                            style={{
                                transform: `rotate(${editedImage.rotation}deg) scale(${zoom})`,
                                filter: `brightness(${editedImage.brightness}%) contrast(${editedImage.contrast}%)`,
                                maxWidth: '100%',
                                maxHeight: '100%',
                                transition: 'transform 0.1s',
                            }} 
                        />
                        {isCropping && cropArea && (
                            <div className="absolute top-0 left-0" style={{ width: imageRef.current?.width, height: imageRef.current?.height, cursor: 'crosshair' }}>
                                {/* Backdrop */}
                                <div className="absolute inset-0 bg-black/60" style={{
                                    clipPath: `polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${cropArea.x}px ${cropArea.y}px, ${cropArea.x}px ${cropArea.y + cropArea.height}px, ${cropArea.x + cropArea.width}px ${cropArea.y + cropArea.height}px, ${cropArea.x + cropArea.width}px ${cropArea.y}px, ${cropArea.x}px ${cropArea.y}px)`
                                }} />
                                {/* Crop box */}
                                <div
                                    className="absolute border-2 border-dashed border-cyan-400"
                                    style={{
                                        left: cropArea.x,
                                        top: cropArea.y,
                                        width: cropArea.width,
                                        height: cropArea.height,
                                        cursor: 'move',
                                    }}
                                    onMouseDown={(e) => handleCropMouseDown(e, 'move')}
                                >
                                    {/* Handles */}
                                    {(['top-left', 'top-center', 'top-right', 'middle-left', 'middle-right', 'bottom-left', 'bottom-center', 'bottom-right'] as ResizingHandle[]).map(handle => (
                                        <div
                                            key={handle}
                                            onMouseDown={(e) => handleCropMouseDown(e, handle)}
                                            className="absolute bg-cyan-400 rounded-full"
                                            style={{
                                                width: CROP_HANDLE_SIZE,
                                                height: CROP_HANDLE_SIZE,
                                                cursor: getCursorForHandle(handle),
                                                left: handle.includes('left') ? -CROP_HANDLE_SIZE / 2 : (handle.includes('right') ? cropArea.width - CROP_HANDLE_SIZE / 2 : cropArea.width / 2 - CROP_HANDLE_SIZE / 2),
                                                top: handle.includes('top') ? -CROP_HANDLE_SIZE / 2 : (handle.includes('bottom') ? cropArea.height - CROP_HANDLE_SIZE / 2 : cropArea.height / 2 - CROP_HANDLE_SIZE / 2),
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                <div className="md:w-1/3 p-6 flex flex-col bg-black/10">
                    <h3 className="text-lg font-bold accent-text mb-4">Editar Imagen</h3>
                    <div className="space-y-4 overflow-y-auto pr-2 flex-grow">
                        <div className="space-y-2">
                            <label>Zoom: {Math.round(zoom * 100)}%</label>
                            <input type="range" min="0.2" max="3" step="0.01" value={zoom} onChange={e => setZoom(+e.target.value)} disabled={isCropping} className="w-full" />
                        </div>
                        <div className="space-y-2">
                            <label>Brillo: {editedImage.brightness}%</label>
                            <input type="range" min="50" max="200" value={editedImage.brightness} onChange={e => setEditedImage({ ...editedImage, brightness: +e.target.value })} className="w-full" />
                        </div>
                        <div className="space-y-2">
                            <label>Contraste: {editedImage.contrast}%</label>
                            <input type="range" min="50" max="200" value={editedImage.contrast} onChange={e => setEditedImage({ ...editedImage, contrast: +e.target.value })} className="w-full" />
                        </div>
                        <div className="space-y-2">
                            <label>Rotación y Recorte</label>
                            <div className="flex space-x-2">
                                <button onClick={() => setEditedImage(i => ({ ...i, rotation: (i.rotation - 90) % 360 }))} className="flex-1 p-2 bg-white/10 rounded hover:bg-white/20">⟲ -90°</button>
                                <button onClick={() => setEditedImage(i => ({ ...i, rotation: (i.rotation + 90) % 360 }))} className="flex-1 p-2 bg-white/10 rounded hover:bg-white/20">⟳ +90°</button>
                                <button onClick={handleToggleCropping} className={`flex-1 p-2 rounded transition-colors ${isCropping ? 'bg-cyan-500 text-black' : 'bg-white/10'}`}>Recortar</button>
                            </div>
                            {isCropping && (
                                <div className="flex space-x-2 pt-2">
                                    <button onClick={applyCrop} disabled={!cropArea || cropArea.width === 0} className="flex-1 p-2 bg-green-600 text-white rounded disabled:opacity-50 hover:bg-green-700">Aplicar Recorte</button>
                                    <button onClick={handleToggleCropping} className="flex-1 p-2 bg-red-600 text-white rounded hover:bg-red-700">Cancelar</button>
                                </div>
                            )}
                        </div>
                        
                        <div className="pt-4 border-t border-white/20">
                            <h4 className="font-semibold mb-3 text-cyan-400">Edición con IA (Gemini)</h4>
                            <div className="space-y-2">
                               <div className="flex items-center gap-2">
                                    <button disabled={!geminiEnabled || isLoading} onClick={handleAutoSet} className="flex-grow flex items-center justify-center gap-2 p-2 bg-cyan-600 text-white rounded disabled:opacity-50 hover:bg-cyan-700 transition-colors font-semibold">
                                     <IconMagic /> Automático
                                   </button>
                                   <button onClick={() => setEditedImage(prev => ({...prev, src: image.originalSrc, brightness: 100, contrast: 100, rotation: 0, isIne: image.isIne}))} className="p-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors" title="Restaurar Original">
                                        <IconRestore />
                                   </button>
                               </div>
                               <div className="grid grid-cols-2 gap-2">
                                   <button disabled={!geminiEnabled || isLoading} onClick={() => handleGeminiEdit("Remove the background, making it transparent.", "remove background")} className="flex flex-col items-center p-2 bg-cyan-800/70 text-white rounded disabled:opacity-50 hover:bg-cyan-800/90 transition-colors text-xs"><IconRemoveBg /> Quitar Fondo</button>
                                   <button disabled={!geminiEnabled || isLoading} onClick={handleStraighten} className="flex flex-col items-center p-2 bg-cyan-800/70 text-white rounded disabled:opacity-50 hover:bg-cyan-800/90 transition-colors text-xs"><IconStraighten /> Enderezar</button>
                                   <button disabled={!geminiEnabled || isLoading} onClick={() => handleGeminiEdit("Optimize the image for clarity and readability as a document.", "optimize")} className="flex flex-col items-center p-2 bg-cyan-800/70 text-white rounded disabled:opacity-50 hover:bg-cyan-800/90 transition-colors text-xs"><IconOptimize /> Optimizar</button>
                                   <button disabled={!geminiEnabled || isLoading} onClick={handleAutoCrop} className="flex flex-col items-center p-2 bg-cyan-800/70 text-white rounded disabled:opacity-50 hover:bg-cyan-800/90 transition-colors text-xs"><IconCrop /> Recorte Auto</button>
                               </div>
                            </div>
                            {!geminiEnabled && <p className="text-xs text-amber-500 mt-2">La edición con IA está deshabilitada. Se requiere una API Key.</p>}
                        </div>
                    </div>
                    <div className="flex justify-end items-center pt-4 mt-4 border-t border-white/20">
                        <div className="flex space-x-3">
                            <button onClick={onClose} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors">Cancelar</button>
                            <button onClick={() => onSave(editedImage)} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors">Guardar</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditModal;