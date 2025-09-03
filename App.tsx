import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { jsPDF } from 'jspdf';
import { PageSettings, ImageObject } from './types';
import { DEFAULT_SETTINGS, CM_TO_PX, PAGE_SIZES, OFFICIAL_INE_DIMENSIONS_CM } from './constants';
import ControlPanel from './components/ControlPanel';
import ImageDrawer from './components/ImageDrawer';
import EditModal from './components/EditModal';
import { getFromLocal, saveToLocal } from './services/localPersistence';

const App: React.FC = () => {
    const [images, setImages] = useState<ImageObject[]>([]);
    const [settings, setSettings] = useState<PageSettings>(DEFAULT_SETTINGS);
    const [editingImage, setEditingImage] = useState<ImageObject | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [previewImages, setPreviewImages] = useState<ImageObject[]>([]);
    const [isImageDrawerOpen, setIsImageDrawerOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const savedImages = getFromLocal<ImageObject[]>('images');
        const savedSettings = getFromLocal<PageSettings>('settings');
        if (savedImages) setImages(savedImages);
        if (savedSettings) setSettings(savedSettings);
    }, []);

    useEffect(() => { saveToLocal('images', images); }, [images]);
    useEffect(() => { saveToLocal('settings', settings); }, [settings]);

    useEffect(() => {
        const generatePreviews = async () => {
            const updatedPreviews = await Promise.all(images.map(async (image) => {
                const previewSrc = await applyEditsToImage(image, 500);
                return { ...image, src: previewSrc };
            }));
            setPreviewImages(updatedPreviews);
        };
        generatePreviews();
    }, [images]);

    const handleImageUpload = (files: FileList) => {
        const newImages: ImageObject[] = Array.from(files).map(file => ({
            id: `${Date.now()}-${Math.random()}`,
            src: URL.createObjectURL(file),
            originalSrc: URL.createObjectURL(file),
            name: file.name,
            isIne: false,
            rotation: 0,
            brightness: 100,
            contrast: 100,
        }));
        setImages(prev => [...prev, ...newImages]);
        setIsImageDrawerOpen(true);
    };

    const updateImage = (updatedImage: ImageObject) => {
        setImages(prev => prev.map(img => img.id === updatedImage.id ? updatedImage : img));
    };

    const deleteImage = (id: string) => {
        setImages(prev => prev.filter(img => img.id !== id));
    };

    const moveImage = useCallback((dragIndex: number, hoverIndex: number) => {
        setImages(prev => {
            const newImages = [...prev];
            const [draggedImage] = newImages.splice(dragIndex, 1);
            newImages.splice(hoverIndex, 0, draggedImage);
            return newImages;
        });
    }, []);

    const applyEditsToImage = (image: ImageObject, quality?: number): Promise<string> => {
        return new Promise(resolve => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = image.src;
            img.onload = () => {
                const { rotation } = image;
                const rads = (rotation * Math.PI) / 180;
                const absRads = Math.abs(rads);
                const sin = Math.sin(absRads);
                const cos = Math.cos(absRads);
                
                const w = img.width;
                const h = img.height;

                const newWidth = w * cos + h * sin;
                const newHeight = w * sin + h * cos;
                
                canvas.width = quality ? Math.min(newWidth, quality) : newWidth;
                const scale = canvas.width / newWidth;
                canvas.height = newHeight * scale;

                if (ctx) {
                    ctx.filter = `brightness(${image.brightness}%) contrast(${image.contrast}%)`;
                    ctx.translate(canvas.width / 2, canvas.height / 2);
                    ctx.rotate(rads);
                    ctx.drawImage(img, -w/2 * scale, -h/2 * scale, w * scale, h*scale);
                }
                resolve(canvas.toDataURL('image/webp', 0.8));
            };
            img.onerror = () => resolve(image.src);
        });
    };
    
    const createDocumentCanvas = async (): Promise<HTMLCanvasElement> => {
        const { pageSize, margins, arrangement, alignment, imageGutter } = settings;
        const pageDimensions = PAGE_SIZES[pageSize];

        const canvas = document.createElement('canvas');
        canvas.width = pageDimensions.width * CM_TO_PX;
        canvas.height = pageDimensions.height * CM_TO_PX;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error("Could not create canvas context");

        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const m = {
            top: margins.top * CM_TO_PX, bottom: margins.bottom * CM_TO_PX,
            left: margins.left * CM_TO_PX, right: margins.right * CM_TO_PX,
        };
        const gutter = imageGutter * CM_TO_PX;
        const drawableWidth = canvas.width - m.left - m.right;
        
        let currentX = m.left;
        let currentY = m.top;
        let rowMaxHeight = 0;

        for (const image of images) {
            const img = new Image();
            img.src = await applyEditsToImage(image);
            await new Promise(r => img.onload = r);

            let imgWidth, imgHeight;

            if (image.isIne) {
                imgWidth = OFFICIAL_INE_DIMENSIONS_CM.width * CM_TO_PX;
                imgHeight = OFFICIAL_INE_DIMENSIONS_CM.height * CM_TO_PX;
            } else {
                const aspectRatio = img.width / img.height;
                if (arrangement === 'horizontal') {
                    const availableWidth = drawableWidth - gutter;
                    imgWidth = images.length > 1 ? availableWidth / 2 : drawableWidth;
                    imgHeight = imgWidth / aspectRatio;
                } else {
                    imgWidth = drawableWidth;
                    imgHeight = imgWidth / aspectRatio;
                }
            }
            
            if (currentY + imgHeight > canvas.height - m.bottom) break;

            if (arrangement === 'vertical') {
                let xPos = m.left;
                if(alignment === 'center') xPos = m.left + (drawableWidth - imgWidth) / 2;
                if(alignment === 'right') xPos = canvas.width - m.right - imgWidth;
                ctx.drawImage(img, xPos, currentY, imgWidth, imgHeight);
                currentY += imgHeight + gutter;
            } else {
                if (currentX !== m.left && currentX + imgWidth > canvas.width - m.right) {
                    currentY += rowMaxHeight + gutter;
                    currentX = m.left;
                    rowMaxHeight = 0;
                }
                ctx.drawImage(img, currentX, currentY, imgWidth, imgHeight);
                currentX += imgWidth + gutter;
                rowMaxHeight = Math.max(rowMaxHeight, imgHeight);
            }
        }
        return canvas;
    }

    const handleGenerate = async (format: 'jpg' | 'pdf', action: 'download' | 'share') => {
        if (images.length === 0) {
            alert("Por favor, sube al menos una imagen antes de generar el documento.");
            return;
        }
        setIsLoading(true);
        try {
            const canvas = await createDocumentCanvas();
            const fileName = `expediente-${Date.now()}`;

            if (format === 'pdf') {
                const pdf = new jsPDF({
                    orientation: PAGE_SIZES[settings.pageSize].width > PAGE_SIZES[settings.pageSize].height ? 'landscape' : 'portrait',
                    unit: 'cm',
                    format: settings.pageSize.toLowerCase() === 'oficio' ? [21.59, 35.56] : 'letter',
                });
                pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight());
                
                if(action === 'download') {
                    pdf.save(`${fileName}.pdf`);
                } else {
                    const pdfBlob = pdf.output('blob');
                    const file = new File([pdfBlob], `${fileName}.pdf`, { type: 'application/pdf' });
                    if (navigator.share && navigator.canShare({ files: [file] })) {
                        await navigator.share({ title: 'Documento de Expediente', files: [file] });
                    } else {
                        alert("La función de compartir no está disponible en este navegador.");
                        pdf.save(`${fileName}.pdf`);
                    }
                }

            } else { 
                 if (action === 'share') {
                    alert("La función de compartir solo está disponible para formato PDF.");
                    setIsLoading(false);
                    return;
                 }
                 const link = document.createElement('a');
                 link.href = canvas.toDataURL('image/jpeg', 0.95);
                 link.download = `${fileName}.jpg`;
                 link.click();
            }
        } catch(error) {
            console.error("Error generating document:", error);
            alert(`Ocurrió un error al generar el documento: ${error}`);
        }
        setIsLoading(false);
    };

    const documentPreviewLayout = useMemo(() => {
        const { pageSize, margins, arrangement, alignment, imageGutter } = settings;
        const pageDimensions = PAGE_SIZES[pageSize];
        const containerWidth = pageDimensions.width;

        const m = {
            top: margins.top, bottom: margins.bottom,
            left: margins.left, right: margins.right,
        };
        const gutter = imageGutter;
        const drawableWidth = containerWidth - m.left - m.right;
        
        let currentX = m.left;
        let currentY = m.top;
        let rowMaxHeight = 0;
        
        const positions = [];

        for (const image of previewImages) {
            let imgWidth, imgHeight;

            if (image.isIne) {
                imgWidth = OFFICIAL_INE_DIMENSIONS_CM.width;
                imgHeight = OFFICIAL_INE_DIMENSIONS_CM.height;
            } else {
                const aspectRatio = 16/9; 
                if (arrangement === 'horizontal') {
                    const availableWidth = drawableWidth - gutter;
                    imgWidth = images.length > 1 ? availableWidth / 2 : drawableWidth;
                    imgHeight = imgWidth / aspectRatio;
                } else {
                    imgWidth = drawableWidth;
                    imgHeight = imgWidth / aspectRatio;
                }
            }
            
            if (currentY + imgHeight > pageDimensions.height - m.bottom) break;

            if (arrangement === 'vertical') {
                let xPos = m.left;
                if (alignment === 'center') xPos = m.left + (drawableWidth - imgWidth) / 2;
                if (alignment === 'right') xPos = containerWidth - m.right - imgWidth;
                positions.push({ id: image.id, src: image.src, top: currentY, left: xPos, width: imgWidth, height: imgHeight });
                currentY += imgHeight + gutter;
            } else {
                if (currentX !== m.left && currentX + imgWidth > containerWidth - m.right) {
                    currentY += rowMaxHeight + gutter;
                    currentX = m.left;
                    rowMaxHeight = 0;
                }
                positions.push({ id: image.id, src: image.src, top: currentY, left: currentX, width: imgWidth, height: imgHeight });
                currentX += imgWidth + gutter;
                rowMaxHeight = Math.max(rowMaxHeight, imgHeight);
            }
        }
        return positions;
    }, [previewImages, images.length, settings]);
    
    return (
        <DndProvider backend={HTML5Backend}>
             <input
                type="file"
                multiple
                accept="image/*"
                ref={fileInputRef}
                onChange={(e) => e.target.files && handleImageUpload(e.target.files)}
                className="hidden"
            />
            <div className="min-h-screen flex flex-col">
                <header className="glass-card shadow-lg p-4 sticky top-0 z-20">
                    <div className="container mx-auto flex items-center justify-between">
                         <div className="flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-3 accent-text" viewBox="0 0 24 24" fill="currentColor">
                               <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2ZM18 20H6V4H13V9H18V20ZM8 12H16V14H8V12ZM8 16H12V18H8V16Z"/>
                            </svg>
                            <h1 className="text-xl md:text-2xl font-bold text-white">Expediente Fácil</h1>
                        </div>
                        <button onClick={() => window.location.reload()} title="Recargar Aplicación" className="p-2 rounded-full hover:bg-white/10 transition-colors">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5M4 4l1.5 1.5A9 9 0 0120.5 15M20 20l-1.5-1.5A9 9 0 013.5 9" />
                           </svg>
                        </button>
                    </div>
                </header>
                
                <ControlPanel
                    settings={settings}
                    setSettings={setSettings}
                    onGenerate={handleGenerate}
                    isLoading={isLoading}
                    onUploadClick={() => fileInputRef.current?.click()}
                    onToggleImageDrawer={() => setIsImageDrawerOpen(p => !p)}
                    imageCount={images.length}
                />

                <main className="flex-grow container mx-auto p-4 flex items-center justify-center">
                   <div className="w-full max-w-2xl h-full p-2 lg:p-4">
                        <div
                            className="relative bg-white shadow-2xl mx-auto transition-all duration-300"
                            style={{
                                aspectRatio: `${PAGE_SIZES[settings.pageSize].width} / ${PAGE_SIZES[settings.pageSize].height}`
                            }}
                        >
                            {documentPreviewLayout.map(pos => (
                                <img
                                    key={pos.id}
                                    src={pos.src}
                                    alt="preview"
                                    className="absolute object-cover bg-gray-200"
                                    style={{
                                        top: `${(pos.top / PAGE_SIZES[settings.pageSize].height) * 100}%`,
                                        left: `${(pos.left / PAGE_SIZES[settings.pageSize].width) * 100}%`,
                                        width: `${(pos.width / PAGE_SIZES[settings.pageSize].width) * 100}%`,
                                        height: `${(pos.height / PAGE_SIZES[settings.pageSize].height) * 100}%`,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </main>
                
                <ImageDrawer 
                    isOpen={isImageDrawerOpen}
                    onClose={() => setIsImageDrawerOpen(false)}
                    images={images}
                    onEdit={setEditingImage}
                    onDelete={deleteImage}
                    onUpdate={updateImage}
                    onMove={moveImage}
                />

                {editingImage && (
                    <EditModal
                        image={editingImage}
                        onClose={() => setEditingImage(null)}
                        onSave={(img) => {
                            updateImage(img);
                            setEditingImage(null);
                        }}
                    />
                )}
            </div>
        </DndProvider>
    );
};

export default App;
