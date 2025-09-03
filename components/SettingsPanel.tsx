import React, { useState } from 'react';
import { PageSettings } from '../types';
import Spinner from './Spinner';

// Icons as functional components
const IconLayoutVertical = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" /></svg>;
const IconLayoutHorizontal = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17h6M9 12h6M9 7h6" /></svg>;
const IconAlignLeft = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h10M4 18h16" /></svg>;
const IconAlignCenter = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M7 12h10m-7 6h4" /></svg>;
const IconAlignRight = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M10 12h10M4 18h16" /></svg>;
const IconMargins = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h8m-8 10h8M7 12h10M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z" /></svg>;

interface SettingsPanelProps {
    settings: PageSettings;
    setSettings: React.Dispatch<React.SetStateAction<PageSettings>>;
    onGenerate: (format: 'jpg' | 'pdf', action: 'download' | 'share') => void;
    isLoading: boolean;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, setSettings, onGenerate, isLoading }) => {
    const [marginsExpanded, setMarginsExpanded] = useState(false);

    const handleMarginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, margins: { ...prev.margins, [name]: parseFloat(value) || 0 } }));
    };
    
    return (
        <div className="glass-card p-4 rounded-xl h-full flex flex-col">
            <h2 className="text-xl font-bold text-center accent-text border-b border-white/20 pb-3 mb-4">Controles</h2>
            
            <div className="space-y-6 overflow-y-auto flex-grow pr-2">
                {/* Page Size */}
                <SettingControl title="Tamaño de Hoja">
                    <div className="grid grid-cols-2 gap-2">
                        <button onClick={() => setSettings(s => ({ ...s, pageSize: 'Carta' }))} className={`p-2 rounded-md text-sm ${settings.pageSize === 'Carta' ? 'bg-cyan-500 text-black font-semibold' : 'bg-white/10'}`}>Carta</button>
                        <button onClick={() => setSettings(s => ({ ...s, pageSize: 'Oficio' }))} className={`p-2 rounded-md text-sm ${settings.pageSize === 'Oficio' ? 'bg-cyan-500 text-black font-semibold' : 'bg-white/10'}`}>Oficio</button>
                    </div>
                </SettingControl>

                {/* Arrangement */}
                <SettingControl title="Acomodo">
                    <div className="grid grid-cols-2 gap-2">
                         <IconButton active={settings.arrangement === 'vertical'} onClick={() => setSettings(s => ({...s, arrangement: 'vertical'}))} tooltip="Vertical"><IconLayoutVertical /></IconButton>
                         <IconButton active={settings.arrangement === 'horizontal'} onClick={() => setSettings(s => ({...s, arrangement: 'horizontal'}))} tooltip="Horizontal"><IconLayoutHorizontal /></IconButton>
                    </div>
                </SettingControl>

                 {/* Alignment */}
                <SettingControl title="Alineación">
                     <div className="grid grid-cols-3 gap-2">
                         <IconButton active={settings.alignment === 'left'} onClick={() => setSettings(s => ({...s, alignment: 'left'}))} tooltip="Izquierda"><IconAlignLeft /></IconButton>
                         <IconButton active={settings.alignment === 'center'} onClick={() => setSettings(s => ({...s, alignment: 'center'}))} tooltip="Centro"><IconAlignCenter /></IconButton>
                         <IconButton active={settings.alignment === 'right'} onClick={() => setSettings(s => ({...s, alignment: 'right'}))} tooltip="Derecha"><IconAlignRight /></IconButton>
                    </div>
                </SettingControl>

                {/* Margins */}
                 <SettingControl title="Márgenes (cm)">
                     <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                        {Object.keys(settings.margins).map((margin) => (
                            <div key={margin}>
                                <label className="capitalize block text-xs font-medium text-gray-400">{margin}</label>
                                <input type="number" name={margin} value={settings.margins[margin as keyof typeof settings.margins]} onChange={handleMarginChange} className="w-full p-1 mt-1 bg-white/5 border border-white/20 rounded-md" step="0.1"/>
                            </div>
                        ))}
                    </div>
                </SettingControl>

                {/* Gutter */}
                <SettingControl title="Separación (cm)">
                     <input type="number" value={settings.imageGutter} onChange={e => setSettings(s => ({ ...s, imageGutter: parseFloat(e.target.value) || 0 }))} className="w-full p-2 bg-white/5 border border-white/20 rounded-md" step="0.1"/>
                </SettingControl>
            </div>

            <div className="pt-4 mt-auto border-t border-white/20 space-y-3">
                 <button onClick={() => onGenerate('pdf', 'download')} disabled={isLoading} className="w-full flex justify-center items-center gap-2 btn-primary font-bold py-2 px-4 rounded-lg disabled:opacity-50">
                    {isLoading ? <Spinner/> : 'Descargar PDF'}
                </button>
                <button onClick={() => onGenerate('jpg', 'download')} disabled={isLoading} className="w-full flex justify-center items-center gap-2 btn-secondary font-bold py-2 px-4 rounded-lg disabled:opacity-50">
                    {isLoading ? <Spinner/> : 'Descargar JPG'}
                </button>
                <button onClick={() => onGenerate('pdf', 'share')} disabled={isLoading} className="w-full flex justify-center items-center gap-2 bg-teal-500 hover:bg-teal-600 font-bold py-2 px-4 rounded-lg disabled:opacity-50">
                    {isLoading ? <Spinner/> : 'Compartir'}
                </button>
            </div>
        </div>
    );
};

const SettingControl: React.FC<{title: string, children: React.ReactNode}> = ({title, children}) => (
    <div>
        <label className="block text-sm font-semibold text-gray-300 mb-2">{title}</label>
        {children}
    </div>
);

const IconButton: React.FC<{active: boolean, onClick: () => void, tooltip: string, children: React.ReactNode}> = ({active, onClick, tooltip, children}) => (
    <div className="relative group flex justify-center">
        <button onClick={onClick} className={`p-2 rounded-md w-full flex justify-center ${active ? 'bg-cyan-500 text-black' : 'bg-white/10'}`}>
            {children}
        </button>
        <span className="absolute bottom-full mb-2 w-max px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">{tooltip}</span>
    </div>
);


export default SettingsPanel;