import { useEffect, useState } from "react";

export function useSearchDialogDOM(): HTMLElement | null {
    const [dom, setDOM] = useState<HTMLElement | null>(null);

    useEffect(() => {
        let frame = 0;

        const sync = () => {
            frame = 0;

            const input = document.querySelector<HTMLInputElement>("input[aria-label=\"搜索聊天记录\"]");
            const dialog = input?.closest<HTMLElement>("[role=\"dialog\"]") ?? null;

            if (!dialog) {
                setDOM((prev) => (prev === null ? prev : null));
                return;
            }

            let next = dialog.querySelector<HTMLElement>(`[data-pull-full-history]`);
            if (!next) {
                const header = dialog.querySelector<HTMLElement>("header");
                const toolbar = header?.nextElementSibling;
                const parent = toolbar instanceof HTMLElement ? toolbar : (header ?? dialog);
                next = document.createElement("div");
                next.setAttribute("data-pull-full-history", "");
                parent.append(next);
            }

            setDOM((prev) => (prev === next ? prev : next));
        };

        const schedule = () => {
            if (frame !== 0) return;
            frame = requestAnimationFrame(sync);
        };

        sync();

        const observer = new MutationObserver(schedule);
        observer.observe(document.body, { childList: true, subtree: true });

        return () => {
            observer.disconnect();
            if (frame !== 0) cancelAnimationFrame(frame);
            for (const stale of document.querySelectorAll(`[data-pull-full-history]`)) stale.remove();
        };
    }, []);

    return dom;
}
