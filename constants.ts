
import { PageSettings } from './types';

export const CM_TO_PX = 37.795; // Approx at 96 DPI

export const PAGE_SIZES = {
    Carta: { width: 21.59, height: 27.94 }, // cm
    Oficio: { width: 21.59, height: 35.56 }, // cm, "Legal" size as "Oficio"
};

export const OFFICIAL_INE_DIMENSIONS_CM = {
    width: 8.56,
    height: 5.398,
};

export const DEFAULT_SETTINGS: PageSettings = {
    pageSize: 'Carta',
    margins: {
        top: 5,
        bottom: 5,
        left: 3,
        right: 2,
    },
    alignment: 'left',
    arrangement: 'vertical',
    imageGutter: 0.5,
};
   