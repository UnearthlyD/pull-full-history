import { defineRendererPlugin } from "@acidify/cecilia-plugin-sdk/renderer";

import PullButton from "./PullButton";

export default defineRendererPlugin({
    activate: (ctx) => {
        ctx.slots.register("chat.header.actions", {
            id: "pull-full-history",
            render: ({ conversation: { peer } }) => <PullButton ctx={ctx} peer={peer} />,
        });
    },
});
