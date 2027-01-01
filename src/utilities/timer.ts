const delay = (timeout: number, signal: AbortSignal | undefined = undefined) => {
    const { promise, resolve, reject } = Promise.withResolvers<void>();
    if (signal?.aborted) {
        reject(signal.reason ?? new DOMException("Aborted", "AbortError"));
        return promise;
    }
    let timer: number | null = null;
    const onAbort = () => {
        if (timer !== null) clearTimeout(timer);
        reject(signal?.reason ?? new DOMException("Aborted", "AbortError"));
    };
    timer = setTimeout(() => {
        resolve();
        signal?.removeEventListener("abort", onAbort);
    }, timeout);
    signal?.addEventListener("abort", onAbort, { once: true });
    return promise;
};

export default { delay };
