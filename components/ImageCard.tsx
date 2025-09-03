import React, { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import type { Identifier, XYCoord } from 'dnd-core';
import { ImageObject, DropItem } from '../types';

interface ImageCardProps {
    image: ImageObject;
    index: number;
    onEdit: (image: ImageObject) => void;
    onDelete: (id: string) => void;
    onUpdate: (image: ImageObject) => void;
    onMove: (dragIndex: number, hoverIndex: number) => void;
}

const ItemTypes = {
    CARD: 'card',
};

const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;

const ImageCard: React.FC<ImageCardProps> = ({ image, index, onEdit, onDelete, onUpdate, onMove }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [{ handlerId }, drop] = useDrop<DropItem, void, { handlerId: Identifier | null }>({
        accept: ItemTypes.CARD,
        collect(monitor) {
            return { handlerId: monitor.getHandlerId() };
        },
        hover(item: DropItem, monitor) {
            if (!ref.current) return;
            const dragIndex = item.index;
            const hoverIndex = index;
            if (dragIndex === hoverIndex) return;
            const hoverBoundingRect = ref.current?.getBoundingClientRect();
            const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
            const clientOffset = monitor.getClientOffset();
            const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top;
            if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) return;
            if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) return;
            onMove(dragIndex, hoverIndex);
            item.index = hoverIndex;
        },
    });

    const [{ isDragging }, drag] = useDrag({
        type: ItemTypes.CARD,
        item: () => ({ id: image.id, index }),
        collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    });

    drag(drop(ref));

    const toggleIne = () => {
        onUpdate({ ...image, isIne: !image.isIne });
    };

    return (
        <div 
            ref={ref}
            data-handler-id={handlerId}
            style={{ opacity: isDragging ? 0.3 : 1 }}
            className="group relative border border-white/20 rounded-lg shadow-sm overflow-hidden cursor-move"
        >
            <img src={image.src} alt={image.name} className="w-full h-28 object-cover transition-transform duration-300 group-hover:scale-110" style={{
                transform: `rotate(${image.rotation}deg) ${isDragging ? 'scale(1.1)' : 'scale(1)'}`,
                filter: `brightness(${image.brightness}%) contrast(${image.contrast}%)`
            }}/>
            <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-2">
                <div className="flex space-x-3">
                    <button onClick={() => onEdit(image)} className="p-2 bg-blue-500/80 rounded-full text-white hover:bg-blue-600 transition"><EditIcon /></button>
                    <button onClick={() => onDelete(image.id)} className="p-2 bg-red-500/80 rounded-full text-white hover:bg-red-600 transition"><DeleteIcon /></button>
                </div>
                <p className="text-white text-xs mt-2 truncate max-w-full px-1">{image.name}</p>
            </div>
             <div className="absolute top-1 right-1">
                <label className="flex items-center space-x-1 bg-black/70 p-1 rounded-full text-xs cursor-pointer">
                    <input type="checkbox" checked={image.isIne} onChange={toggleIne} className="form-checkbox h-4 w-4 rounded bg-gray-600 border-gray-500 text-cyan-400 focus:ring-0" />
                    <span className="font-bold text-gray-200 pr-1 select-none">INE</span>
                </label>
            </div>
        </div>
    );
};

export default ImageCard;