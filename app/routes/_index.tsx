import { marketingHeaders, marketingMeta } from "@/lib/landing-subpages";
import Landing from "@/pages/Landing";

export const headers = marketingHeaders;

export function meta() {
  return marketingMeta({
    title: "Manatki — One prompt. A whole deck.",
    description:
      "Manatki is a free, open-source AI design studio that turns your notes into editable slides and social graphics that match your brand. Bring your own key; export to PowerPoint, Google Slides, PDF and PNG.",
    path: "/",
  });
}

/**
 * The public home page.
 *
 * `/` is marketing only — it holds no session-dependent content, renders
 * outside the app providers (see `STANDALONE_ROUTES` in `root.tsx`), and is
 * prerendered at build time. The workspace lives at `/decks`; signed-in
 * visitors who land here are forwarded there by `Landing` itself.
 */
export default function IndexRoute() {
  return <Landing />;
}
