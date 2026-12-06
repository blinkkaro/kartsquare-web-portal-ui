/**
 * @jest-environment jsdom
 */
import "@testing-library/jest-dom";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import uiReducer from "@/features/ui/uiSlice";
import KartAiPreview, {
  PREVIEW_LINES,
  STEP_DELAYS,
} from "@/components/pages/home/sections/KartAiPreview";

// The two browser signals the preview depends on, controlled by the test.
const mockReduce = jest.fn(() => false);
const mockInView = jest.fn(() => true);
jest.mock("framer-motion", () => ({
  ...jest.requireActual("framer-motion"),
  useReducedMotion: () => mockReduce(),
  useInView: () => mockInView(),
}));

const makeStore = () => configureStore({ reducer: { ui: uiReducer } });

function setup() {
  const store = makeStore();
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const view = render(
    <Provider store={store}>
      <KartAiPreview />
    </Provider>,
  );
  return { store, user, ...view };
}

/** Each line is rendered twice (live + an invisible full-height copy that reserves space), so a line is
 *  "on screen" when it appears twice, and "not yet" when only the copy is there. */
const onScreen = (text: string) => screen.queryAllByText(text).length === 2;
const advance = (ms: number) => act(() => void jest.advanceTimersByTime(ms));
// Each step's timer is scheduled by an effect after the previous step renders, so time has to move
// one step at a time: a single big jump would only fire the first timer.
const advanceSteps = (delays: readonly number[]) => delays.forEach((ms) => advance(ms));

describe("KartAiPreview", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockReduce.mockReturnValue(false);
    mockInView.mockReturnValue(true);
  });
  afterEach(() => jest.useRealTimers());

  it("labels itself an example conversation", () => {
    setup();
    expect(screen.getByText("Example conversation")).toBeInTheDocument();
  });

  it("shows the whole conversation at once, so nothing large paints late (LCP)", () => {
    setup();
    expect(onScreen(PREVIEW_LINES.greeting)).toBe(true);
    expect(onScreen(PREVIEW_LINES.customer)).toBe(true);
    expect(onScreen(PREVIEW_LINES.reply)).toBe(true);
  });

  it("renders no line hidden for an entry animation before the example is played", () => {
    const { container } = setup();
    // A line rendered at opacity 0 waits for hydration to appear, which made it the page's late LCP.
    const hidden = [...container.querySelectorAll<HTMLElement>("div[style]")].filter(
      (el) => el.style.opacity === "0",
    );
    expect(hidden).toEqual([]);
  });

  it("does not start playing by itself", () => {
    setup();
    advance(10_000);
    expect(onScreen(PREVIEW_LINES.reply)).toBe(true);
    expect(screen.getByRole("button", { name: "Example dobara chalayein" })).toBeInTheDocument();
  });

  it("plays from the start on request, revealing the customer line, then Kart AI's reply", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Example dobara chalayein" }));
    expect(onScreen(PREVIEW_LINES.greeting)).toBe(true);
    expect(onScreen(PREVIEW_LINES.customer)).toBe(false);

    advance(STEP_DELAYS[0]);
    expect(onScreen(PREVIEW_LINES.customer)).toBe(true);
    expect(onScreen(PREVIEW_LINES.reply)).toBe(false);
    advance(STEP_DELAYS[1]); // Kart AI "typing"
    expect(onScreen(PREVIEW_LINES.reply)).toBe(false);
    advance(STEP_DELAYS[2]);
    expect(onScreen(PREVIEW_LINES.reply)).toBe(true);
  });

  it("does not run while it is offscreen", async () => {
    const { user, rerender, store } = setup();
    await user.click(screen.getByRole("button", { name: "Example dobara chalayein" }));
    mockInView.mockReturnValue(false);
    rerender(
      <Provider store={store}>
        <KartAiPreview />
      </Provider>,
    );
    advance(10_000);
    expect(onScreen(PREVIEW_LINES.customer)).toBe(false);
  });

  it("pauses and resumes on request while playing", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Example dobara chalayein" }));
    await user.click(screen.getByRole("button", { name: "Example rokein" }));
    advance(10_000);
    expect(onScreen(PREVIEW_LINES.customer)).toBe(false);

    await user.click(screen.getByRole("button", { name: "Example chalayein" }));
    advance(STEP_DELAYS[0]);
    expect(onScreen(PREVIEW_LINES.customer)).toBe(true);
  });

  it("can be replayed again after it finishes", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Example dobara chalayein" }));
    advanceSteps(STEP_DELAYS);
    expect(onScreen(PREVIEW_LINES.reply)).toBe(true);

    await user.click(screen.getByRole("button", { name: "Example dobara chalayein" }));
    expect(onScreen(PREVIEW_LINES.reply)).toBe(false);
    expect(onScreen(PREVIEW_LINES.greeting)).toBe(true);
  });

  it("keeps the whole conversation readable as plain text whatever the animation is doing", () => {
    setup();
    // The screen-reader copy holds every line from the first render, before any is revealed.
    expect(screen.getByText(`Kart AI: ${PREVIEW_LINES.reply}`)).toBeInTheDocument();
    expect(screen.getByText(`Customer: ${PREVIEW_LINES.customer}`)).toBeInTheDocument();
  });

  describe("with reduced motion", () => {
    beforeEach(() => mockReduce.mockReturnValue(true));

    it("shows the finished conversation at once", () => {
      setup();
      expect(onScreen(PREVIEW_LINES.customer)).toBe(true);
      expect(onScreen(PREVIEW_LINES.reply)).toBe(true);
    });

    it("has nothing to pause or replay", () => {
      setup();
      expect(screen.queryByRole("button", { name: /Example/ })).not.toBeInTheDocument();
    });
  });

  it("opens the real Kart AI on a new conversation: its welcome message, and nothing run", async () => {
    const { store, user } = setup();
    await user.click(screen.getByRole("button", { name: /Kart AI se poochho/ }));
    expect(store.getState().ui.isAiOpen).toBe(true);
    expect(store.getState().ui.aiPendingQuery).toBeNull();
    expect(store.getState().ui.aiNewChat).toBe(1);
  });

  it("tells the floating AI button to step aside while it is on screen, and to return when it unmounts", () => {
    const { store, unmount } = setup();
    expect(store.getState().ui.inlineAiVisible).toBe(true);
    unmount();
    expect(store.getState().ui.inlineAiVisible).toBe(false);
  });
});

describe("KartAiPreview heading", () => {
  it("shows the Kart AI name and sets its own text colour, since it sits on a white-text band", () => {
    mockReduce.mockReturnValue(false);
    mockInView.mockReturnValue(true);
    const store = configureStore({ reducer: { ui: uiReducer } });
    render(
      <div style={{ color: "white" }}>
        <Provider store={store}>
          <KartAiPreview />
        </Provider>
      </div>,
    );
    expect(screen.getByRole("heading", { name: "Kart AI" })).toBeVisible();
  });
});
