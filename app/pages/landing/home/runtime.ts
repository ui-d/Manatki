/**
 * Behaviour for the marketing home page demos.
 *
 * The markup is rendered (and server-rendered) by `markup.tsx`; this module
 * wires it up after mount. It is a port of the design reference's scripts,
 * which share one piece of state: the selected example and its draft. All
 * state lives in this closure — nothing is persisted or sent anywhere — and
 * `initHome` returns a cleanup that removes every listener it added.
 */
import {
  ARTWORK_NAMES,
  EXAMPLE_KINDS,
  EXPORT_OPTIONS,
  FONT_NAMES,
  FONTS,
  ORIGINAL_DESIGNS,
  PROJECT_COUNT,
  PROJECTS,
  SCHEMES,
  SIZE_NAMES,
  SIZES,
  SLIDE_COUNT,
  SLIDE_SECONDS,
  STEP_NEXT_LABELS,
  STEPS,
  VISIT_SECONDS,
  createDrafts,
  wrap,
  type Design,
  type DesignChoice,
} from "./data";
import {
  buildPdf,
  buildZip,
  canvasToBlob,
  canvasToBytes,
  saveBlob,
} from "./files";
import { swipe } from "./motion";
import { createRenderer, loadArt } from "./render";

export interface HomeOptions {
  /** URL prefix of the folder holding art.png, inside.png and pace.png. */
  assetBase: string;
}

type FileType = "pdf" | "zip";

const escapeHtml = (text: string): string =>
  text.replace(/[&<>"]/g, (c) =>
    c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&quot;",
  );

const icon = (name: string): string =>
  `<svg aria-hidden="true" class="ic"><use href="#${name}"/></svg>`;

const labelCanvas = (canvas: HTMLCanvasElement, label: string): void => {
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", label);
};

const pressed = (el: Element, on: boolean): void =>
  el.setAttribute("aria-pressed", String(on));

type Timers = Set<ReturnType<typeof setTimeout>>;

export function initHome(root: HTMLElement, options: HomeOptions): () => void {
  const controller = new AbortController();
  const timers: Timers = new Set();
  try {
    return setup(root, options, controller, timers);
  } catch (error) {
    // A partial start must not leave document listeners or timers behind.
    controller.abort();
    for (const id of timers) clearTimeout(id);
    timers.clear();
    throw error;
  }
}

function setup(
  root: HTMLElement,
  options: HomeOptions,
  controller: AbortController,
  timers: Timers,
): () => void {
  const { signal } = controller;

  function $<T extends Element = HTMLElement>(selector: string): T {
    const el = root.querySelector<T>(selector);
    if (!el) throw new Error(`Home page markup is missing ${selector}`);
    return el;
  }
  const $$ = <T extends Element = HTMLElement>(selector: string): T[] => [
    ...root.querySelectorAll<T>(selector),
  ];
  const later = (fn: () => void, ms: number): ReturnType<typeof setTimeout> => {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };
  const cancel = (id: ReturnType<typeof setTimeout> | undefined): void => {
    if (id === undefined) return;
    clearTimeout(id);
    timers.delete(id);
  };
  const reducedMotion = (): boolean =>
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Elements ---------------------------------------------------------
  const cards = $$<HTMLButtonElement>("#examples .cover");
  const modal = $<HTMLDialogElement>("dialog.mk-walkthrough");
  const reader = $<HTMLDialogElement>("#reader");
  const readerPaper = $(".readerPaper");
  const design = $<HTMLCanvasElement>("#design");
  const theater = $(".theater");
  const headline = $<HTMLInputElement>("#headline");
  const copy = $("#copy");
  const copyPrompt = $("#copyPrompt");
  const feedback = $("#feedback");
  const workflowSample = $(".workflow .sample");
  const stage = $(".showcase .stage");
  const showcase = $(".showcase");

  // The demos append into these; clear them so a remount starts clean.
  for (const selector of [
    ".dots",
    "#steps",
    ".presets",
    "#images",
    "#palette",
    "#fonts",
    "#sizes",
    "#slidestrip",
    "#chart",
    "#fixes",
  ]) {
    $(selector).replaceChildren();
  }

  // ---- State ------------------------------------------------------------
  const drafts = createDrafts();
  const art = loadArt(options.assetBase);
  const renderer = createRenderer(art.images);
  let index = 0;
  let step = 0;
  let project = PROJECTS[0];
  let current: Design = drafts[0].current;
  let slide = 0;
  let chartIndex = 2;
  let fixes = drafts[0].checks;
  let fileType: FileType = "pdf";
  let pending: ReturnType<typeof setTimeout> | undefined;
  let tipTimer: ReturnType<typeof setTimeout> | undefined;
  let lastTyping = 0;
  let pageNumber = 0;

  const page = (n: number, scale = 1): HTMLCanvasElement =>
    renderer.page(current, project, n, scale);
  const cover = (
    format = 0,
    canvas?: HTMLCanvasElement,
    scale = 1,
  ): HTMLCanvasElement =>
    renderer.cover(current, project, format, canvas, scale);

  // ---- Hero: example carousel --------------------------------------------
  const dots = cards.map((card, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", card.getAttribute("aria-label") ?? "");
    button.innerHTML = `<i class="swatchArt thumb${i}"></i><span>${escapeHtml(EXAMPLE_KINDS[i])}<small>${escapeHtml(PROJECTS[i].name)}</small></span>`;
    button.onclick = () => select(i);
    card.onclick = () => (i === index ? viewSlides() : select(i));
    $(".dots").append(button);
    return button;
  });

  function select(i: number): void {
    const previous = index;
    index = wrap(i, PROJECT_COUNT);
    const motion = previous !== index && !reducedMotion();
    cards.forEach((card, j) => {
      const d = wrap(j - index, PROJECT_COUNT);
      card.dataset.position = String(d);
      card.setAttribute("aria-hidden", String(d !== 0));
      pressed(dots[j], j === index);
      card.tabIndex = d === 0 ? 0 : -1;
      card.setAttribute("aria-label", `View ${PROJECTS[j].name} presentation`);
      if (motion && !d) {
        card.getAnimations().forEach((animation) => animation.cancel());
        card.animate(
          [
            {
              transform: "translate(12%, -6%) rotate(9deg) scale(.93)",
              opacity: 0.75,
            },
            {
              transform: "translate(-1%, 0%) rotate(-5deg) scale(1.015)",
              offset: 0.75,
            },
            { transform: "rotate(-4deg)" },
          ],
          { duration: 480, easing: "cubic-bezier(.16,.83,.3,1)" },
        );
      }
    });
    copy.textContent = PROJECTS[index].brief;
    if (motion) {
      copy.animate(
        [
          { opacity: 0, translate: "0px 4px" },
          { opacity: 1, translate: "0px 0px" },
        ],
        { duration: 350 },
      );
    }
    draw(workflowSample, step);
    activateProject();
  }

  $("#examples").addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      select(index + (e.key === "ArrowRight" ? 1 : -1));
      dots[index].focus({ preventScroll: true });
    },
    { signal },
  );

  copyPrompt.onclick = async () => {
    try {
      await navigator.clipboard.writeText(copy.textContent ?? "");
      feedback.textContent = "Copied";
      copyPrompt.innerHTML = icon("tick");
    } catch {
      // Clipboard access was refused: select the text so Copy still works.
      const range = document.createRange();
      range.selectNodeContents(copy);
      const selection = getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      feedback.textContent = "Select Copy to finish";
    }
    cancel(tipTimer);
    tipTimer = later(() => {
      feedback.textContent = "";
      copyPrompt.innerHTML = icon("duplicate");
    }, 2200);
  };

  // ---- How it works -------------------------------------------------------
  function draw(el: HTMLElement, n: number): void {
    const p = PROJECTS[index];
    el.dataset.art = String(p.art);
    el.dataset.step = String(n);
    if (n === 0) {
      el.innerHTML = `<div class="papers"><div class="briefPaper"></div><div class="note"><div class="noteTitle">${icon("sheet")} ${escapeHtml(p.name)} brief</div><p>${escapeHtml(p.brief)}</p><div class="tags"><span>5 slides</span><span>16:9</span><span>${escapeHtml(p.name)} kit</span></div></div></div>`;
    } else if (n === 1) {
      const clone = cards[index].cloneNode(true) as HTMLButtonElement;
      clone.disabled = true;
      el.innerHTML = `<div class="stage"></div><div class="miniTools">${icon("pen")}<b>Aa</b><i></i><i></i><i></i></div>`;
      el.firstElementChild?.append(clone);
    } else {
      const rows = EXPORT_OPTIONS.map(
        ([letter, type, info]) =>
          `<div><i>${escapeHtml(letter)}</i>${escapeHtml(type)}<small>${escapeHtml(info)}</small></div>`,
      ).join("");
      el.innerHTML = `<div class="fileList"><strong>${escapeHtml(p.name)} · Export options</strong>${rows}</div>`;
    }
  }

  const tabs = STEPS.map(([title, description, symbol], i) => {
    const button = document.createElement("button");
    button.type = "button";
    const glyph =
      i === 0 ? '<svg class="stars"><use href="#spark"/></svg>' : icon(symbol);
    button.innerHTML = `${glyph}${escapeHtml(title)}<span>${escapeHtml(description)}</span>`;
    button.onclick = () => {
      step = i;
      tabs.forEach((tab, j) => pressed(tab, i === j));
      draw(workflowSample, i);
    };
    $("#steps").append(button);
    return button;
  });

  function demo(n: number): void {
    $("dialog.mk-walkthrough h3").textContent = STEPS[n][0];
    $("dialog.mk-walkthrough > p").textContent = STEPS[n][1];
    draw($("dialog.mk-walkthrough .sample"), n);
    const back = $<HTMLButtonElement>("#back");
    const next = $<HTMLButtonElement>("#next");
    back.hidden = n === 0;
    back.onclick = () => demo(n - 1);
    next.textContent = STEP_NEXT_LABELS[n];
    next.onclick = () => {
      if (n === STEPS.length - 1) {
        modal.close();
        $("#studio").scrollIntoView();
        headline.focus({ preventScroll: true });
      } else {
        demo(n + 1);
      }
    };
    if (!modal.open) modal.showModal();
  }
  $("#watch").onclick = () => demo(0);
  $("#close").onclick = () => modal.close();

  const closeOnBackdrop = (dialog: HTMLDialogElement) => (e: MouseEvent) => {
    const r = dialog.getBoundingClientRect();
    const outside =
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom;
    if (e.target === dialog && outside) dialog.close();
  };
  modal.onclick = closeOnBackdrop(modal);

  // ---- Header navigation ---------------------------------------------------
  const feature = $("#featureToggle");
  const menu = $("#menuToggle");
  const featureList = $("#featureList");
  function navigation(open: boolean, submenu: boolean): void {
    menu.setAttribute("aria-expanded", String(open));
    $("#primary").classList.toggle("open", open);
    feature.setAttribute("aria-expanded", String(submenu));
    featureList.hidden = !submenu;
  }
  const within = (target: EventTarget | null, selector: string): boolean =>
    target instanceof Element && target.closest(selector) !== null;

  feature.onclick = () => navigation(false, Boolean(featureList.hidden));
  menu.onclick = () =>
    navigation(menu.getAttribute("aria-expanded") !== "true", false);
  document.addEventListener(
    "click",
    (e) => {
      if (!within(e.target, "#featureToggle,#menuToggle"))
        navigation(false, false);
    },
    { signal },
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") navigation(false, false);
    },
    { signal },
  );
  document.addEventListener(
    "focusin",
    (e) => {
      if (!within(e.target, ".mk-home header")) navigation(false, false);
    },
    { signal },
  );
  const scrollHeader = (): void => {
    $(".top").classList.toggle("pinned", scrollY > 45);
  };
  window.addEventListener("scroll", scrollHeader, { passive: true, signal });
  scrollHeader();

  // ---- Editor ---------------------------------------------------------------
  const presets = PROJECTS.map((p, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = p.name;
    button.style.setProperty("--swatch", SCHEMES[p.art][0]);
    button.onclick = () => select(i);
    $(".presets").append(button);
    return button;
  });

  function group(id: DesignChoice, labels: readonly string[]): void {
    labels.forEach((label, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", label);
      button.title = label;
      if (id === "palette") {
        button.style.background = `linear-gradient(120deg,${SCHEMES[i][0]} 65%,${SCHEMES[i][1]} 65%)`;
      } else if (id === "images") {
        button.dataset.art = String(i);
      } else {
        button.textContent = label;
      }
      button.onclick = () => change({ [id]: i });
      $(`#${id}`).append(button);
    });
  }
  group("images", ARTWORK_NAMES);
  group(
    "palette",
    SCHEMES.map((scheme) => scheme[3]),
  );
  group("fonts", FONT_NAMES);
  group("sizes", SIZE_NAMES);

  function change(fields: Partial<Design>, typing = false): void {
    const draft = drafts[index];
    const keys = Object.keys(fields) as (keyof Design)[];
    if (keys.every((key) => current[key] === fields[key])) return;
    if (!typing || Date.now() - lastTyping > 800) draft.past.push(current);
    if (draft.past.length > 80) draft.past.shift();
    lastTyping = typing ? Date.now() : 0;
    draft.future = [];
    current = { ...current, ...fields };
    draft.current = current;
    render();
  }
  function restore(from: "past" | "future", to: "past" | "future"): void {
    const draft = drafts[index];
    const previous = draft[from].pop();
    if (!previous) return;
    draft[to].push(current);
    current = previous;
    draft.current = current;
    lastTyping = 0;
    render();
  }
  $("#undo").onclick = () => restore("past", "future");
  $("#redo").onclick = () => restore("future", "past");
  headline.oninput = () => change({ title: headline.value }, true);
  $("#reset").onclick = () => change(ORIGINAL_DESIGNS[index]);

  function render(): void {
    const { past, future } = drafts[index];
    $<HTMLButtonElement>("#undo").disabled = !past.length;
    $<HTMLButtonElement>("#redo").disabled = !future.length;
    if (headline.value !== current.title) headline.value = current.title;
    for (const id of ["fonts", "palette", "images", "sizes"] as const) {
      [...$(`#${id}`).children].forEach((button, i) =>
        pressed(button, current[id] === i),
      );
    }
    $("#dimensions").textContent = `${SIZES[current.sizes].join(" × ")} px`;
    design.setAttribute("aria-label", `${project.name} — ${current.title}`);
    cover(current.sizes, design);
    $("#downloadState").textContent = "";
    cancel(pending);
    pending = later(
      () => {
        show(slide);
        $$("#slidestrip button").forEach((button, j) =>
          button.replaceChildren(page(j, 0.12)),
        );
        previewFiles();
      },
      document.activeElement === headline ? 125 : 0,
    );
  }

  function activateProject(): void {
    project = PROJECTS[index];
    current = drafts[index].current;
    lastTyping = 0;
    presets.forEach((button, i) => pressed(button, i === index));
    $("#editorName").textContent = `${project.name} / Editor`;
    $("#presentName").textContent = `${project.name} / ${project.format}`;
    theater.setAttribute(
      "aria-label",
      `${project.name} presentation. Use arrow keys to navigate.`,
    );
    $("#reportName").textContent = `${project.name} / Link activity`;
    slide = 0;
    project.labels.forEach((label, i) =>
      $("#slidestrip").children[i]?.setAttribute(
        "aria-label",
        `Slide ${i + 1}, ${label}`,
      ),
    );
    fixes = drafts[index].checks;
    proof();
    chart();
    render();
  }

  // ---- Brand check -----------------------------------------------------------
  function proof(): void {
    const [bg, ink, accent, name] = SCHEMES[project.art];
    const font = FONT_NAMES[project.font];
    const count = fixes.filter(Boolean).length;
    const mock = $("#proofArt");
    const state = $("#proofState");
    $("#proofName").textContent = `${project.name} / Brand check`;
    state.textContent =
      count === 3
        ? "All checks passed"
        : `${3 - count}${count === 2 ? " issue" : " issues"}`;
    state.classList.toggle("ok", count === 3);
    $("#brandColors").innerHTML = [bg, ink, accent]
      .map((color) => `<i style="background:${color}"></i>`)
      .join("");
    $("#brandFont").textContent = font;
    mock.style.setProperty("--paper", fixes[0] ? bg : "#ffe1e8");
    mock.style.setProperty("--print", fixes[0] ? ink : "#922d49");
    mock.style.setProperty("--indent", fixes[2] ? "6%" : "2%");
    mock.style.setProperty(
      "--display",
      fixes[1] ? FONTS[project.font] : "monospace",
    );
    $(".checkArt").dataset.art = String(project.art);
    $(".byline").textContent = `///  ${project.name}`;
    $("#checkTitle").textContent = project.poster;
    $("#repair").textContent =
      count === 3
        ? "Reset example"
        : count === 2
          ? "Apply last fix"
          : "Apply all fixes";
    const list = $("#fixes");
    list.replaceChildren();
    const rows: readonly (readonly [string, string])[] = [
      ["Color", `${name} palette`],
      ["Typeface", font],
      ["Left margin", "Match the logo"],
    ];
    rows.forEach(([key, value], i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = `<i>${fixes[i] ? icon("tick") : "!"}</i><span>${escapeHtml(key)}<small>${escapeHtml(value)}</small></span><b>${fixes[i] ? "Undo" : "Fix"}</b>`;
      pressed(button, fixes[i]);
      button.onclick = () => {
        fixes[i] = !fixes[i];
        proof();
        (list.children[i] as HTMLElement | undefined)?.focus({
          preventScroll: true,
        });
      };
      list.append(button);
    });
  }
  $("#repair").onclick = () => {
    fixes.fill(!fixes.every(Boolean));
    proof();
  };

  // ---- Presenter view ----------------------------------------------------------
  for (let i = 0; i < SLIDE_COUNT; i++) {
    const button = document.createElement("button");
    button.type = "button";
    button.onclick = () => show(i);
    $("#slidestrip").append(button);
  }
  const slideLabel = (n: number): string =>
    n === 0 ? current.title : project.labels[n];

  function show(n: number): void {
    slide = wrap(n, SLIDE_COUNT);
    const next = wrap(slide + 1, SLIDE_COUNT);
    const now = page(slide, 0.8);
    const upcoming = page(next, 0.35);
    labelCanvas(now, slideLabel(slide));
    labelCanvas(upcoming, slideLabel(next));
    $("#current").replaceChildren(now);
    $("#future").replaceChildren(upcoming);
    const isLast = slide === SLIDE_COUNT - 1;
    $("#count").textContent =
      `${slide + 1} / ${SLIDE_COUNT} · ${project.labels[slide]}`;
    $("#upcoming").textContent = isLast ? "Back to start" : "Up next";
    $("#advance").textContent = isLast ? "Restart" : "Next";
    $<HTMLButtonElement>("#prev").disabled = !slide;
    $$("#slidestrip button").forEach((button, i) =>
      pressed(button, i === slide),
    );
  }
  $("#prev").onclick = () => show(slide - 1);
  $("#advance").onclick = () => show(slide + 1);

  const expand = $("#expand");
  let madeInert: HTMLElement[] = [];
  function setFocusMode(full: boolean): void {
    theater.classList.toggle("focus", full);
    document.body.style.overflow = full ? "hidden" : "";
    $("#expand span").textContent = full ? "Exit focus" : "Focus mode";
    // Everything outside the theater goes inert while it fills the screen;
    // only what this call made inert is released again.
    if (!full) {
      for (const el of madeInert) el.inert = false;
      madeInert = [];
      return;
    }
    for (
      let branch: Element = theater;
      branch !== document.body && branch.parentElement;
      branch = branch.parentElement
    ) {
      for (const sibling of branch.parentElement.children) {
        if (sibling === branch || !(sibling instanceof HTMLElement)) continue;
        if (sibling.inert) continue;
        sibling.inert = true;
        madeInert.push(sibling);
      }
    }
  }
  expand.onclick = () => {
    setFocusMode(!theater.classList.contains("focus"));
    expand.focus({ preventScroll: true });
  };
  document.addEventListener(
    "keydown",
    (e) => {
      if (root.querySelector("dialog[open]")) return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (within(e.target, "input,textarea,select,[contenteditable]")) return;
      if (e.key === "Escape" && theater.classList.contains("focus")) {
        expand.click();
      }
      const r = theater.getBoundingClientRect();
      const offCentre =
        r.top > innerHeight * 0.55 || r.bottom < innerHeight * 0.45;
      if (e.defaultPrevented || offCentre) return;
      if (e.key === "ArrowRight") show(slide + 1);
      if (e.key === "ArrowLeft" && slide) show(slide - 1);
    },
    { signal },
  );

  // ---- Analytics sample -----------------------------------------------------------
  function chart(): void {
    const list = $("#chart");
    list.replaceChildren();
    project.labels.forEach((label, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = `<span>${escapeHtml(label)}</span><i style="width:${SLIDE_SECONDS[i] * 3}%"></i><b>${SLIDE_SECONDS[i]}s</b>`;
      button.onclick = () => {
        chartIndex = i;
        for (const item of list.children) pressed(item, item === button);
        const share = Math.round((SLIDE_SECONDS[i] / VISIT_SECONDS) * 100);
        $("#insight").textContent =
          `${label} accounted for ${share}% of the average visit.`;
      };
      list.append(button);
    });
    (list.children[chartIndex] as HTMLElement | undefined)?.click();
  }

  // ---- Sample downloads --------------------------------------------------------------
  function previewFiles(): void {
    const deck = fileType === "pdf";
    $$("#fileOptions button").forEach((button) =>
      pressed(button, button.dataset.file === fileType),
    );
    const spread = $(".spread");
    spread.dataset.file = fileType;
    spread.replaceChildren(
      ...(deck
        ? [page(3, 0.32), page(2, 0.32), page(0, 0.35)]
        : [
            cover(0, undefined, 0.3),
            cover(2, undefined, 0.27),
            cover(1, undefined, 0.3),
          ]),
    );
    $(".packageNote").textContent =
      `${project.name}${deck ? "   /   Presentation" : "   /   Campaign images"}`;
    $("#download").textContent = `Download ${fileType.toUpperCase()}`;
  }
  $$("#fileOptions button").forEach((button) => {
    button.onclick = () => {
      fileType = button.dataset.file === "zip" ? "zip" : "pdf";
      $("#downloadState").textContent = "";
      previewFiles();
    };
  });
  $(".underEditor a").onclick = () =>
    $('#fileOptions [data-file="zip"]').click();

  const download = $<HTMLButtonElement>("#download");
  download.onclick = async () => {
    const status = $("#downloadState");
    download.disabled = true;
    status.textContent = "Preparing your files…";
    try {
      await art.ready;
      const type = fileType;
      const file = project.name.replace(/\W/g, "");
      if (type === "pdf") {
        const pages = await Promise.all(
          Array.from({ length: SLIDE_COUNT }, (_, i) =>
            canvasToBytes(page(i), "image/jpeg"),
          ),
        );
        saveBlob(buildPdf(pages), `${file}-Manatki.pdf`);
      } else {
        const entries = await Promise.all(
          SIZES.map(async (size, i) => ({
            name: `${SIZE_NAMES[i]}-${size.join("x")}.png`,
            data: await canvasToBytes(cover(i), "image/png"),
          })),
        );
        saveBlob(buildZip(entries), `${file}-Manatki.zip`);
      }
      status.textContent = `Your ${type.toUpperCase()} is ready. Check your downloads.`;
    } catch {
      status.textContent =
        "Couldn’t create the file. Reload the page and try again.";
    } finally {
      download.disabled = false;
    }
  };
  $("#save").onclick = async () => {
    try {
      await art.ready;
      const kind = SIZE_NAMES[current.sizes].toLowerCase();
      saveBlob(await canvasToBlob(design, "image/png"), `Manatki-${kind}.png`);
    } catch {
      $("#dimensions").textContent = "Couldn’t save. Try again.";
    }
  };

  // ---- Slide reader --------------------------------------------------------------------
  function paintReader(n: number): void {
    pageNumber = wrap(n, SLIDE_COUNT);
    const paper = page(pageNumber);
    labelCanvas(paper, slideLabel(pageNumber));
    readerPaper.replaceChildren(paper);
    $("#readerName").textContent =
      `${project.name} / ${project.labels[pageNumber]}`;
    $("#readerCount").textContent = `${pageNumber + 1} / ${SLIDE_COUNT}`;
  }
  function viewSlides(): void {
    paintReader(0);
    reader.showModal();
    document.body.style.overflow = "hidden";
  }
  $("#viewDeck").onclick = viewSlides;
  $("#readerPrev").onclick = () => paintReader(pageNumber - 1);
  $("#readerNext").onclick = () => paintReader(pageNumber + 1);
  $("#readerEdit").onclick = () => reader.close();
  $("#readerClose").onclick = () => reader.close();
  reader.onclose = () => {
    document.body.style.overflow = "";
  };
  reader.onkeydown = (e) => {
    if (e.key === "ArrowRight") paintReader(pageNumber + 1);
    if (e.key === "ArrowLeft") paintReader(pageNumber - 1);
  };
  reader.onclick = closeOnBackdrop(reader);

  // ---- Motion: swipe, tilt, reveal ---------------------------------------------------------
  swipe(stage, (d) => select(index + d), signal);
  swipe(readerPaper, (d) => paintReader(pageNumber + d), signal);

  const motionOK = matchMedia("(prefers-reduced-motion: no-preference)");
  let frame = 0;
  showcase.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" || !motionOK.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = showcase.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        stage.style.transform = `rotateY(${dx * 9}deg) rotateX(${-dy * 9}deg) translateZ(9px)`;
      });
    },
    { signal },
  );
  showcase.addEventListener(
    "pointerleave",
    () => {
      cancelAnimationFrame(frame);
      stage.style.transform = "";
    },
    { signal },
  );

  let observer: IntersectionObserver | undefined;
  if (motionOK.matches && "IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("rise");
          reveal.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );
    $$(".workflow,.proof,.editor,.report,.package,.end h2").forEach((el) =>
      reveal.observe(el),
    );
    observer = reveal;
  }

  // ---- Start ---------------------------------------------------------------------------------
  tabs[0].click();
  select(0);
  art.ready
    .then(() => {
      if (signal.aborted) return;
      render();
      if (reader.open) paintReader(pageNumber);
    })
    .catch(() => {
      if (signal.aborted) return;
      $("#downloadState").textContent = "Please reload to load the artwork.";
    });

  return () => {
    controller.abort();
    observer?.disconnect();
    cancelAnimationFrame(frame);
    for (const id of timers) clearTimeout(id);
    timers.clear();
    if (modal.open) modal.close();
    if (reader.open) reader.close();
    if (theater.classList.contains("focus")) setFocusMode(false);
    document.body.style.overflow = "";
  };
}
