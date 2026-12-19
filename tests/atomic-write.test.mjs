import atomicWriteFile from "../src/atomic-write.mjs";

describe("atomicWriteFile", () => {
  it("renames a complete temporary file in the destination directory", async () => {
    const calls = [];
    const fsDep = {
      writeFile: async (...args) => calls.push(["write", ...args]),
      rename: async (...args) => calls.push(["rename", ...args]),
    };
    await atomicWriteFile(fsDep, "/target/file.json", "data");
    const temporary = calls[0][1];
    expect(temporary).toMatch(/^\/target\/file\.json\.[0-9a-f-]+\.tmp$/);
    expect(calls).toEqual([
      ["write", temporary, "data", { encoding: "utf8", flag: "wx" }],
      ["rename", temporary, "/target/file.json"],
    ]);
  });

  it("removes the temporary file after a failed write or rename", async () => {
    for (const stage of ["write", "rename"]) {
      const removed = [];
      const failure = Error(stage);
      const fsDep = {
        writeFile: async () => {
          if (stage === "write") throw failure;
        },
        rename: async () => {
          throw failure;
        },
        unlink: async (file) => {
          removed.push(file);
          throw Error("cleanup failed");
        },
      };
      await expect(atomicWriteFile(fsDep, "/target/file.json", "data")).rejects.toBe(failure);
      expect(removed).toHaveLength(1);
    }
  });

  it("does not remove an existing temporary file after a collision", async () => {
    const failure = Object.assign(Error("exists"), { code: "EEXIST" });
    let removed = false;
    await expect(
      atomicWriteFile(
        {
          writeFile: async () => {
            throw failure;
          },
          unlink: async () => {
            removed = true;
          },
        },
        "/target/file.json",
        "data",
      ),
    ).rejects.toBe(failure);
    expect(removed).toBe(false);
  });
});
