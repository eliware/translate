import pLimit from "../src/p-limit.mjs";

describe("pLimit", () => {
  it("limits concurrency", async () => {
    let running = 0;
    let maximum = 0;
    let release;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    const limit = pLimit(2);
    const tasks = Array.from({ length: 5 }, (_, index) =>
      limit(async () => {
        running += 1;
        maximum = Math.max(maximum, running);
        if (running === 2) release();
        await gate;
        running -= 1;
        return index;
      }),
    );
    expect(await Promise.all(tasks)).toEqual([0, 1, 2, 3, 4]);
    expect(maximum).toBe(2);
  });
});
