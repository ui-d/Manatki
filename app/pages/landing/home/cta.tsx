import { trackLandingCta, type LandingCta } from "@/lib/landing-analytics";
import { GITHUB_URL } from "@/lib/landing-content";

import { useStudioHref } from "../chrome";

interface StudioCtaProps {
  cta: LandingCta;
  className: string;
  children: React.ReactNode;
}

/**
 * A call-to-action into the product: the sign-in/sign-up flow for visitors,
 * the workspace for anyone already signed in. Each instance reads the session
 * itself so the surrounding static markup never has to re-render.
 */
export function StudioCta({ cta, className, children }: StudioCtaProps) {
  const studio = useStudioHref();
  return (
    <a
      className={className}
      href={studio.href}
      onClick={() => trackLandingCta(cta)}
    >
      {children}
    </a>
  );
}

/** Header "Sign in" link; hidden once a session exists. */
export function SignInLink() {
  const studio = useStudioHref();
  if (!studio.signInHref) return null;
  return (
    <a
      className="signin"
      href={studio.signInHref}
      onClick={() => trackLandingCta("header-signin")}
    >
      Sign in
    </a>
  );
}

interface GithubLinkProps {
  cta: LandingCta;
  className?: string;
  children: React.ReactNode;
}

export function GithubLink({ cta, className, children }: GithubLinkProps) {
  return (
    <a
      className={className}
      href={GITHUB_URL}
      target="_blank"
      rel="noreferrer noopener"
      onClick={() => trackLandingCta(cta)}
    >
      {children}
    </a>
  );
}
