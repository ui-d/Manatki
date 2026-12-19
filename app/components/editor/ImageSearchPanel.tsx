import { callAction } from "@agent-native/core/client/hooks";
import { useT } from "@agent-native/core/client/i18n";
import { IconX, IconSearch, IconLoader2 } from "@tabler/icons-react";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SearchResult {
  url: string;
  thumbnail: string;
  title: string;
}

interface ImageSearchPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectImage?: (url: string) => void;
  /** Set the picked image as the current slide's full-bleed background. */
  onSetBackground?: (url: string) => void;
}

export default function ImageSearchPanel({
  open,
  onOpenChange,
  onSelectImage,
  onSetBackground,
}: ImageSearchPanelProps) {
  const t = useT();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onOpenChange(false);
      }
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClick);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClick);
    };
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await callAction(
        "search-images",
        { q: query.trim() },
        { method: "GET" },
      );
      setResults(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : t("raw.searchFailed"));
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (url: string) => {
    // Primary click inserts when a target exists; otherwise the only
    // available placement is the background.
    if (onSelectImage) onSelectImage(url);
    else onSetBackground?.(url);
    onOpenChange(false);
  };

  const handleSetBackground = (url: string) => {
    onSetBackground?.(url);
    onOpenChange(false);
  };

  if (!open) return null;

  return createPortal(
    <div
      ref={panelRef}
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 9999,
      }}
      className="w-[min(24rem,calc(100vw-24px))] max-h-[480px] bg-popover border border-border rounded-xl shadow-2xl shadow-black/60 overflow-hidden flex flex-col"
    >
      <div className="px-4 pt-3 pb-2 flex items-center justify-between flex-shrink-0">
        <h3 className="text-sm font-semibold text-foreground">
          {t("raw.imageSearchTitle")}
        </h3>
        <button
          onClick={() => onOpenChange(false)}
          className="text-muted-foreground/70 hover:text-muted-foreground transition-colors"
          aria-label="Close"
        >
          <IconX className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 pb-3 flex-shrink-0">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/70" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t("raw.searchImagesPlaceholder")}
              className="w-full pl-8 pr-3 py-1.5 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground/70 outline-none focus:border-brand/50"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={loading || !query.trim()}
            className="px-3 py-1.5 rounded-lg bg-brand hover:bg-brand-hover disabled:opacity-50 text-brand-foreground text-xs font-medium transition-colors"
          >
            {loading ? (
              <IconLoader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              t("raw.search")
            )}
          </button>
        </div>
      </div>

      <div className="px-4 pb-4 overflow-y-auto flex-1">
        {error && (
          <div className="text-center py-4 text-red-400/70 text-xs">
            {error}
          </div>
        )}
        {!loading && results.length === 0 && !error && (
          <div className="text-center py-8 text-muted-foreground text-xs">
            {t("raw.searchForLogosImagesIcons")}
          </div>
        )}
        {loading && (
          <div className="flex items-center justify-center py-8">
            <IconLoader2 className="w-4 h-4 text-muted-foreground animate-spin" />
          </div>
        )}
        {results.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {results.map((result, i) => (
              <Tooltip key={i}>
                <TooltipTrigger asChild>
                  <div className="relative group aspect-square rounded-md overflow-hidden border border-border bg-muted hover:ring-2 hover:ring-brand/50 transition-all">
                    <button
                      onClick={() => handleSelect(result.url)}
                      className="w-full h-full"
                      aria-label={result.title}
                    >
                      <img
                        src={result.thumbnail}
                        alt={result.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </button>
                    {onSetBackground && onSelectImage && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSetBackground(result.url);
                        }}
                        className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-[10px] py-1 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                      >
                        {t("raw.setAsBackground")}
                      </button>
                    )}
                  </div>
                </TooltipTrigger>
                <TooltipContent>{result.title}</TooltipContent>
              </Tooltip>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
