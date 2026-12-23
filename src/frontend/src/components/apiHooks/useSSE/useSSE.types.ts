export interface UseSSEHookData<T> {
    data: T | null;
    loading: boolean;
    error: unknown;
    isOpen: boolean;
    stop: ()=>void;
    reset: ()=>void
}