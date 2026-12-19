import { describe, expect, it } from "vitest";

import {
  FONTS,
  ORIGINAL_DESIGNS,
  PROJECTS,
  SCHEMES,
  SIZES,
  SLIDE_COUNT,
  SLIDE_SECONDS,
  VISIT_SECONDS,
  createDrafts,
  wrap,
} from "./data";

describe("home page sample data", () => {
  it("gives every project a full five-slide outline within range", () => {
    for (const project of PROJECTS) {
      expect(project.labels).toHaveLength(SLIDE_COUNT);
      expect(project.points).toHaveLength(3);
      expect(SCHEMES[project.art]).toBeDefined();
      expect(FONTS[project.font]).toBeDefined();
      expect(project.title.length).toBeLessThanOrEqual(48);
    }
  });

  it("has one dwell time per slide that sums to the sample visit", () => {
    expect(SLIDE_SECONDS).toHaveLength(SLIDE_COUNT);
    expect(VISIT_SECONDS).toBe(86);
  });

  it("starts each draft from its project's original slide design", () => {
    const drafts = createDrafts();
    expect(drafts).toHaveLength(PROJECTS.length);
    drafts.forEach((draft, i) => {
      expect(draft.current).toEqual(ORIGINAL_DESIGNS[i]);
      expect(SIZES[draft.current.sizes]).toEqual([1920, 1080]);
      expect(draft.past).toEqual([]);
      expect(draft.future).toEqual([]);
      expect(draft.checks).toEqual([false, false, false]);
    });
  });

  it("keeps drafts isolated from each other and from the originals", () => {
    const [first, second] = createDrafts();
    first.current.title = "Changed";
    first.checks[0] = true;
    expect(second.checks[0]).toBe(false);
    expect(ORIGINAL_DESIGNS[0].title).toBe(PROJECTS[0].title);
    expect(createDrafts()[0].current.title).toBe(PROJECTS[0].title);
  });
});

describe("wrap", () => {
  it("wraps in both directions", () => {
    expect(wrap(5, 5)).toBe(0);
    expect(wrap(-1, 5)).toBe(4);
    expect(wrap(-6, 5)).toBe(4);
    expect(wrap(3, 5)).toBe(3);
  });
});
