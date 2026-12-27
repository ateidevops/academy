import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ load: vi.fn(), upsert: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => {
  const query = { select: () => query, eq: () => query, maybeSingle: () => db.load() };
  return { supabase: { from: () => ({ ...query, upsert: db.upsert }) } };
});
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: "ann" } }) }));

import { useCloudState } from "@/hooks/useCloudState";

const add = (n: number) => (prev: number[]) => [...prev, n];

describe("useCloudState", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    db.upsert.mockResolvedValue({ error: null });
  });
  afterEach(cleanup);

  it("keeps a change made while the saved copy is still loading", async () => {
    let finish = (_: unknown) => {};
    db.load.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const { result } = renderHook(() => useCloudState<number[]>("loading", []));
    act(() => result.current[1](add(3)));
    await act(async () => finish({ data: { value: [1, 2] }, error: null }));
    expect(result.current[0]).toEqual([1, 2, 3]);
    await waitFor(() => expect(db.upsert).toHaveBeenCalledWith(expect.objectContaining({ key: "loading", value: [1, 2, 3] }), expect.anything()), { timeout: 2000 });
  });

  it("saves a change after its page closes, and shows it on the next page", async () => {
    db.load.mockResolvedValue({ data: { value: [1] }, error: null });
    const first = renderHook(() => useCloudState<number[]>("moving", []));
    await waitFor(() => expect(first.result.current[2]).toBe(true));
    act(() => first.result.current[1](add(2)));
    first.unmount();
    const second = renderHook(() => useCloudState<number[]>("moving", []));
    expect(second.result.current[0]).toEqual([1, 2]);
    await waitFor(() => expect(db.upsert).toHaveBeenCalledTimes(1), { timeout: 2000 });
  });

  it("doesn't overwrite the account when the saved copy couldn't be loaded", async () => {
    db.load.mockResolvedValue({ data: null, error: { message: "offline" } });
    const { result } = renderHook(() => useCloudState<number[]>("offline", []));
    await act(async () => {});
    act(() => result.current[1](add(1)));
    await new Promise((resolve) => setTimeout(resolve, 1000));
    expect(result.current[0]).toEqual([1]);
    expect(db.upsert).not.toHaveBeenCalled();
  });
});
