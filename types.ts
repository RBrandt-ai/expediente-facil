
export interface ImageObject {
  id: string;
  src: string;
  originalSrc: string;
  name: string;
  isIne: boolean;
  rotation: number;
  brightness: number;
  contrast: number;
}

export interface PageSettings {
  pageSize: 'Carta' | 'Oficio';
  margins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  alignment: 'left' | 'center' | 'right';
  arrangement: 'vertical' | 'horizontal';
  imageGutter: number;
}

export type EditMode = 'brightness' | 'contrast' | 'remove-bg' | 'straighten' | 'optimize';

export interface DropItem {
  index: number;
}
   