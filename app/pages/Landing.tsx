import { appPath } from "@agent-native/core/client/api-path";
import { useSession } from "@agent-native/core/client/hooks";
import { Analytics } from "@vercel/analytics/react";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";

import { STUDIO_PATH } from "./landing/chrome";

import "./landing/home/home.css";
import { HomeMarkup } from "./landing/home/markup";
import { initHome } from "./landing/home/runtime";

/** Folder (under `public/`) holding the demo artwork and sprite sheets. */
const HOME_ASSETS = "/landing/home";

/**
 * Send signed-in visitors on to the workspace.
 *
 * `/` is a static marketing page for everyone, so someone whose bookmark still
 * points here would otherwise land on the pitch for a product they already
 * use. The forward waits for the session to actually resolve — guessing from a
 * cached hint would send signed-out visitors to a sign-in bounce. Subpages do
 * NOT forward: a signed-in user clicking "Self-host" wants to read the page.
 */
function useForwardSignedInToStudio(): void {
  const { session, isLoading } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoading || !session) return;
    navigate(STUDIO_PATH, { replace: true });
  }, [isLoading, session, navigate]);
}

/**
 * The marketing home page.
 *
 * The markup is server-rendered; the interactive demos (example carousel,
 * brand check, playground, presenter, sample downloads) are wired up after
 * mount by `initHome` and run entirely in the browser on sample data. All
 * styles are scoped to `.mk-home` (see `landing/home/home.css`).
 */
export default function Landing() {
  useForwardSignedInToStudio();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    try {
      return initHome(root, { assetBase: appPath(HOME_ASSETS) });
    } catch (error) {
      // The page still reads fine as static content; surface the failure
      // instead of taking the whole route down to the error boundary.
      console.error("Home page demos failed to start", error);
      return undefined;
    }
  }, []);

  return (
    <div ref={rootRef} className="mk-home">
      <link
        rel="preload"
        as="image"
        href={appPath(`${HOME_ASSETS}/pace.png`)}
        fetchPriority="high"
      />
      <HomeMarkup />
      <Analytics />
    </div>
  );
}
