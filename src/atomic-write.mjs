import { randomUUID } from "node:crypto";

async function atomicWriteFile(fsDep, filePath, content) {
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  try {
    await fsDep.writeFile(temporaryPath, content, { encoding: "utf8", flag: "wx" });
    await fsDep.rename(temporaryPath, filePath);
  } catch (error) {
    if (error.code !== "EEXIST") await fsDep.unlink(temporaryPath).catch(() => {});
    throw error;
  }
}

export default atomicWriteFile;
