import React, { useState, useRef, useEffect } from 'react';
import { PageSettings } from '../types';
import Spinner from './Spinner';

const IconUpload = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M9.25 13.25a.75.75 0 001.5 0V4.636l2.955 3.129a.75.75 0 001.09-1.03l-4.25-4.5a.75.75 0 00-1.09 0l-4.25 4.5a.75.75 0 101.09 1.03L9.25 4.636v8.614z" /><path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" /></svg>;
const IconGallery = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M1 5.25A2.25 2.25 0 013.25 3h13.5A2.25 2.25 0 0119 5.25v9.5A2.25 2.25 0 0116.75 17H3.25A2.25 2.25 0 011 14.75v-9.5zm1.5 0v7.5a.75.75 0 00.75.75h13.5a.75.75 0 00.75-.75v-7.5a.75.75 0 00-.75-.75H3.25a.75.75 0 00-.75.75z" clipRule="evenodd" /></svg>;
const IconLayoutVertical = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" /></svg>;
const IconLayoutHorizontal = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M4 6h16M4 10h16M4 14h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const IconAlignLeft = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h10M4 18h16" /></svg>;
const IconAlignCenter = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M7 12h10m-7 6h4" /></svg>;
const IconAlignRight = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M10 12h10M4 18h16" /></svg>;
const IconMargins = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M2 3a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H3a1 1 0 01-1-1V3zm2 1h12v12H4V4zm2 2a1 1 0 011 1v6a1 1 0 11-2 0V7a1 1 0 011-1zm8 0a1 1 0 011 1v6a1 1 0 11-2 0V7a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const IconPDF = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M15.5 2.75a.75.75 0 01.75.75v13a.75.75 0 01-1.5 0V4.28L6.22 16.53a.75.75 0 01-1.06-1.06L14.44 4.25H4.75a.75.75 0 010-1.5h10.75z" clipRule="evenodd" /></svg>;
const IconJPG = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M5.25 5.25a3 3 0 00-3 3v4.5a3 3 0 003 3h9.5a3 3 0 003-3v-4.5a3 3 0 00-3-3h-9.5zM8 10a2 2 0 114 0 2 2 0 01-4 0z" /><path d="M2.25 9.75A2.75 2.75 0 015 7h10a2.75 2.75 0 012.75 2.75v.5A2.75 2.75 0 0115 13H5A2.75 2.75 0 012.25 10.25v-.5z" /></svg>;
const IconShare = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M13 4.5a2.5 2.5 0 11.702 4.289l-4.01 2.228a2.514 2.514 0 010 1.966l4.01 2.228A2.5 2.5 0 1113 15.5a2.5 2.5 0 01-.702-4.289l-4.01-2.228a2.514 2.514 0 010-1.966l4.01-2.228A2.5 2.5 0 0113 4.5z" /></svg>;

interface ControlPanelProps {
    settings: PageSettings;
    setSettings: React.Dispatch<React.SetStateAction<PageSettings>>;
    onGenerate: (format: 'jpg' | 'pdf', action: 'download' | 'share') => void;
    isLoading: boolean;
    onUploadClick: () => void;
    onToggleImageDrawer: () => void;
    imageCount: number;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ settings, setSettings, onGenerate, isLoading, onUploadClick, onToggleImageDrawer, imageCount }) => {
    const [marginsOpen, setMarginsOpen] = useState(false);
    const marginsRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (marginsRef.current && !marginsRef.current.contains(event.target as Node)) {
                setMarginsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleMarginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, margins: { ...prev.margins, [name]: parseFloat(value) || 0 } }));
    };

    return (
        <div className="glass-card shadow-lg p-2 sticky top-[80px] z-10 container mx-auto rounded-xl">
            <div className="flex items-center justify-center flex-wrap gap-2 md:gap-4">
                <IconButton tooltip="Subir Imágenes" onClick={onUploadClick}><IconUpload /></IconButton>
                <div className="relative">
                    <IconButton tooltip="Galería" onClick={onToggleImageDrawer}><IconGallery /></IconButton>
                    {imageCount > 0 && <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">{imageCount}</span>}
                </div>
                
                <ControlGroupSeparator />

                <div className="flex items-center bg-white/5 rounded-full">
                    <IconButton tooltip="Carta" active={settings.pageSize === 'Carta'} onClick={() => setSettings(s => ({ ...s, pageSize: 'Carta' }))}>C</IconButton>
                    <IconButton tooltip="Oficio" active={settings.pageSize === 'Oficio'} onClick={() => setSettings(s => ({ ...s, pageSize: 'Oficio' }))}>O</IconButton>
                </div>
                <div className="flex items-center bg-white/5 rounded-full">
                    <IconButton tooltip="Acomodo Vertical" active={settings.arrangement === 'vertical'} onClick={() => setSettings(s => ({ ...s, arrangement: 'vertical' }))}><IconLayoutVertical /></IconButton>
                    <IconButton tooltip="Acomodo Horizontal" active={settings.arrangement === 'horizontal'} onClick={() => setSettings(s => ({ ...s, arrangement: 'horizontal' }))}><IconLayoutHorizontal /></IconButton>
                </div>
                <div className="flex items-center bg-white/5 rounded-full">
                    <IconButton tooltip="Alinear Izquierda" active={settings.alignment === 'left'} onClick={() => setSettings(s => ({ ...s, alignment: 'left' }))}><IconAlignLeft /></IconButton>
                    <IconButton tooltip="Alinear Centro" active={settings.alignment === 'center'} onClick={() => setSettings(s => ({ ...s, alignment: 'center' }))}><IconAlignCenter /></IconButton>
                    <IconButton tooltip="Alinear Derecha" active={settings.alignment === 'right'} onClick={() => setSettings(s => ({ ...s, alignment: 'right' }))}><IconAlignRight /></IconButton>
                </div>

                <div className="relative" ref={marginsRef}>
                    <IconButton tooltip="Márgenes y Separación" onClick={() => setMarginsOpen(o => !o)} active={marginsOpen}><IconMargins /></IconButton>
                    {marginsOpen && (
                        <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 glass-card p-4 rounded-lg shadow-2xl w-64 z-20 space-y-3">
                            <div>
                                <label className="text-sm font-semibold mb-2 block text-center">Márgenes (cm)</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {Object.keys(settings.margins).map((margin) => (
                                        <div key={margin}>
                                            <label className="capitalize block text-xs text-gray-400">{margin}</label>
                                            <input type="number" name={margin} value={settings.margins[margin as keyof typeof settings.margins]} onChange={handleMarginChange} className="w-full p-1 mt-1 bg-white/5 border border-white/20 rounded-md text-sm" step="0.1" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                             <div>
                                <label className="text-sm font-semibold mb-2 block text-center">Separación entre imágenes (cm)</label>
                                <input type="number" value={settings.imageGutter} onChange={e => setSettings(s => ({ ...s, imageGutter: parseFloat(e.target.value) || 0 }))} className="w-full p-1 bg-white/5 border border-white/20 rounded-md text-sm" step="0.1" />
                            </div>
                        </div>
                    )}
                </div>

                <ControlGroupSeparator />

                <IconButton tooltip="Descargar PDF" onClick={() => onGenerate('pdf', 'download')} disabled={isLoading}>{isLoading ? <Spinner /> : <IconPDF />}</IconButton>
                <IconButton tooltip="Descargar JPG" onClick={() => onGenerate('jpg', 'download')} disabled={isLoading}>{isLoading ? <Spinner /> : <IconJPG />}</IconButton>
                <IconButton tooltip="Compartir PDF" onClick={() => onGenerate('pdf', 'share')} disabled={isLoading}>{isLoading ? <Spinner /> : <IconShare />}</IconButton>
            </div>
        </div>
    );
};

const IconButton: React.FC<{ active?: boolean; onClick: () => void; tooltip: string; children: React.ReactNode; disabled?: boolean }> = ({ active = false, onClick, tooltip, children, disabled = false }) => (
    <div className="relative group flex justify-center">
        <button onClick={onClick} disabled={disabled} className={`p-2 h-10 w-10 flex items-center justify-center rounded-full transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${active ? 'bg-cyan-500 text-black' : 'hover:bg-white/10'}`}>
            {children}
        </button>
        <span className="absolute top-full mt-2 w-max px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-30">{tooltip}</span>
    </div>
);

const ControlGroupSeparator = () => <div className="h-6 w-px bg-white/20 hidden md:block"></div>;

export default ControlPanel;
