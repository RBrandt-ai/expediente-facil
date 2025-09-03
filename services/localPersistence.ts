
export const saveToLocal = <T,>(key: string, value: T): void => {
    try {
        const serializedState = JSON.stringify(value);
        localStorage.setItem(key, serializedState);
    } catch (error) {
        console.error("Error saving to local storage", error);
    }
};

export const getFromLocal = <T,>(key: string): T | null => {
    try {
        const serializedState = localStorage.getItem(key);
        if (serializedState === null) {
            return null;
        }
        return JSON.parse(serializedState) as T;
    } catch (error) {
        console.error("Error reading from local storage", error);
        return null;
    }
};
   