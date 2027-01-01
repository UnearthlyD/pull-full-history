import type { MessagePage, Peer } from "@acidify/cecilia-plugin-sdk/model";
import type { RendererExtensionContext } from "@acidify/cecilia-plugin-sdk/renderer";
import { Button, Spinner, toast } from "@acidify/cecilia-plugin-sdk/ui";
import { ArrowDownToLine } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchDialogDOM } from "./useSearchDialogHost";
import timer from "./utilities/timer";

type Props = { ctx: RendererExtensionContext; peer: Peer };

export default ({ ctx, peer }: Props) => {
    const dialog = useSearchDialogDOM();

    const controllerRef = useRef<AbortController | null>(null);
    useEffect(() => {
        if (!dialog) controllerRef.current?.abort();
    }, [dialog]);
    useEffect(() => {
        return () => controllerRef.current?.abort();
    }, []);

    const [pulling, setPulling] = useState(false);
    const [pageNumber, setPageNumber] = useState(0);
    const onPress = async () => {
        if (controllerRef.current) return;

        const controller = new AbortController();
        controllerRef.current = controller;
        setPulling(true);
        setPageNumber(0);

        try {
            const { pageDelayMs = 50 } = ctx.config.get<{ pageDelayMs?: number }>();

            let page: MessagePage = await ctx.chat.getMessages(peer);
            while ((controller.signal.throwIfAborted(), true) && page.hasMore && page.nextCursor != null && page.nextCursor > 1) {
                if (pageDelayMs > 0) await timer.delay(pageDelayMs, controller.signal);
                page = await ctx.chat.getMessages(peer, { cursor: page.nextCursor });
                setPageNumber((n) => n + 1);
            }
        } catch (e) {
            if (!controller.signal.aborted) {
                toast.danger(e instanceof Error ? e.message : String(e));
            }
        } finally {
            if (controllerRef.current === controller) controllerRef.current = null;
            setPulling(false);
            setPageNumber(0);
        }
    };

    return dialog
        ? createPortal(
            <Button className="w-full" variant="danger-soft" isPending={pulling} onPress={onPress}>
                {pulling ? <Spinner /> : <ArrowDownToLine className="size-3.5" aria-hidden="true" />}
                {pulling ? `拉取第 ${pageNumber} 页聊天记录中` : "拉取全部聊天记录"}
            </Button>,
            dialog,
        )
        : null;
};
