"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type SaveFn = () => Promise<void> | void;

type Entry = { save: SaveFn; isDirty: boolean };

type Ctx = {
    register: (key: string, entry: Entry) => () => void;
    update: (key: string, entry: Entry) => void;
    saveAll: () => Promise<void>;
    saving: boolean;
    hasChanges: boolean;
    message: string | null;
};

const SaveChangesContext = createContext<Ctx | null>(null);

export function SaveChangesProvider({ children }: { children: React.ReactNode }) {
    const entries = useRef(new Map<string, Entry>());
    const [saving, setSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    const recompute = () => {
        setHasChanges([...entries.current.values()].some((e) => e.isDirty));
    };

    const register = useCallback((key: string, entry: Entry) => {
        entries.current.set(key, entry);
        recompute();
        return () => {
            entries.current.delete(key);
            recompute();
        };
    }, []);

    const update = useCallback((key: string, entry: Entry) => {
        entries.current.set(key, entry);
        recompute();
    }, []);

    const saveAll = useCallback(async () => {
        const dirty = [...entries.current.entries()].filter(([, e]) => e.isDirty);
        if (dirty.length === 0) return;

        setSaving(true);
        setMessage(null);
        const results = await Promise.allSettled(dirty.map(([, e]) => e.save()));
        const failed = results.filter((r) => r.status === "rejected").length;

        setMessage(
            failed === 0
                ? "All changes saved"
                : `Saved ${dirty.length - failed} of ${dirty.length} sections`
        );
        setSaving(false);
        setTimeout(() => setMessage(null), 3000);
    }, []);

    return (
        <SaveChangesContext.Provider
            value={{ register, update, saveAll, saving, hasChanges, message }}
        >
            {children}
        </SaveChangesContext.Provider>
    );
}

export function useSaveChanges() {
    const ctx = useContext(SaveChangesContext);
    if (!ctx) throw new Error("useSaveChanges must be used within SaveChangesProvider");
    return ctx;
}

/** Call inside each section: useRegisterSave("work-experience", handleSave, dirty) */
export function useRegisterSave(key: string, save: SaveFn, isDirty: boolean) {
    const { register, update } = useSaveChanges();
    const saveRef = useRef(save);
    saveRef.current = save;

    useEffect(
        () => register(key, { save: () => saveRef.current(), isDirty: false }),
        [key, register]
    );

    useEffect(() => {
        update(key, { save: () => saveRef.current(), isDirty });
    }, [key, isDirty, update]);
}