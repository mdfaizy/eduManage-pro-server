import { inflateSync } from "node:zlib";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, lstat, realpath, open, unlink, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import * as a from "../people/core.js";
import { current } from "../plan/entitlements.js";
function crc32(b: Buffer) {
  let n = 0xffffffff;
  for (const byte of b) {
    n ^= byte;
    for (let i = 0; i < 8; i++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0);
  }
  return (n ^ 0xffffffff) >>> 0;
}
export const digest = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
export function png(encoded: string) {
  const b = Buffer.from(encoded, "base64");
  a.invalid(
    b.length > 65536 ||
      b.toString("base64") !== encoded ||
      b.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a",
  );
  let pos = 8,
    width = 0,
    height = 0,
    channels = 0;
  const parts: Buffer[] = [];
  while (pos + 12 <= b.length) {
    const size = b.readUInt32BE(pos),
      end = pos + 8 + size;
    a.invalid(end + 4 > b.length || crc32(b.subarray(pos + 4, end)) !== b.readUInt32BE(end));
    const type = b.toString("latin1", pos + 4, pos + 8),
      data = b.subarray(pos + 8, end);
    if (pos === 8) {
      a.invalid(type !== "IHDR" || size !== 13 || data[8] !== 8 || data.readUIntBE(10, 3) !== 0);
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      channels = ({ 0: 1, 2: 3, 4: 2, 6: 4 } as Record<number, number>)[data[9]];
      a.invalid(!width || !height || !channels || width * height > 1000000);
    } else if (type === "IDAT") parts.push(data);
    else if (type === "IEND") {
      a.invalid(size !== 0 || end + 4 !== b.length || !parts.length);
      const stride = 1 + width * channels,
        expected = stride * height;
      try {
        const data = Buffer.concat(parts);
        const result: unknown = inflateSync(data, { maxOutputLength: expected, info: true });
        if (
          !result ||
          typeof result !== "object" ||
          !("buffer" in result) ||
          !Buffer.isBuffer(result.buffer) ||
          !("engine" in result) ||
          !result.engine ||
          typeof result.engine !== "object" ||
          !("bytesWritten" in result.engine)
        )
          throw Error();
        a.invalid(result.buffer.length !== expected || result.engine.bytesWritten !== data.length);
        for (let i = 0; i < expected; i += stride) a.invalid(result.buffer[i] > 4);
        return b;
      } catch {
        throw new a.z.ZodError([]);
      }
    } else a.invalid(true);
    pos = end + 4;
  }
  throw new a.z.ZodError([]);
}
async function folder(schoolId: number) {
  const root = process.env.LOCAL_DOCUMENT_ROOT;
  if (!root || !path.isAbsolute(root) || !["development", "test"].includes(process.env.NODE_ENV ?? ""))
    throw a.deny();
  const dir = path.join(root, String(schoolId));
  await mkdir(dir, { recursive: true, mode: 0o700 });
  if ((await realpath(dir)) !== path.resolve(dir)) throw a.deny();
  return dir;
}
const file = async (schoolId: number, key: string) =>
  path.join(await folder(schoolId), a.z.uuid().parse(key));
export async function usage(c: a.Reader) {
  const { tx, schoolId } = c,
    dir = await folder(schoolId);
  const files = new Set(await readdir(dir));
  let bytes = 0,
    missing = 0,
    mismatched = 0;
  for (const row of await tx.privateDocument.findMany({
    where: { schoolId, deletedAt: null },
    select: { storageKey: true, sizeBytes: true, checksum: true },
  })) {
    bytes += row.sizeBytes;
    if (!files.delete(row.storageKey)) {
      missing++;
      continue;
    }
    const f = await file(schoolId, row.storageKey),
      stat = await lstat(f);
    if (!stat.isFile() || stat.size !== row.sizeBytes || digest(await readFile(f)) !== row.checksum)
      mismatched++;
  }
  return { bytes, missing, mismatched, orphaned: files.size };
}
export async function store(c: a.Ctx, b: Buffer) {
  const u = await usage(c);
  a.conflict(u.missing || u.mismatched || u.orphaned, "Storage reconciliation required");
  const { plan } = await current(c.schoolId, c.tx);
  if (plan.storageLimit != null) {
    const scale = process.env.NODE_ENV === "test" ? Number(process.env.TEST_BYTES_PER_UNIT) : 0;
    a.conflict(
      !Number.isSafeInteger(scale) || scale <= 0 || plan.storageLimit.mul(scale).lt(u.bytes + b.length),
      "Storage capacity unavailable",
    );
  }
  const storageKey = randomUUID(),
    f = await file(c.schoolId, storageKey);
  const handle = await open(f, "wx", 0o600);
  c.rollback!.push(() => unlink(f));
  try {
    await handle.writeFile(b);
    await handle.sync();
  } finally {
    await handle.close();
  }
  return { storageKey, sizeBytes: b.length, checksum: digest(b) };
}
export async function load(
  c: a.Reader,
  row: { storageKey: string; sizeBytes: number; checksum: string },
) {
  const f = await file(c.schoolId, row.storageKey),
    stat = await lstat(f);
  a.conflict(!stat.isFile() || stat.size !== row.sizeBytes, "Document unavailable");
  const b = await readFile(f);
  a.conflict(digest(b) !== row.checksum, "Document unavailable");
  return b;
}
export async function retire(c: a.Ctx, key: string) {
  const f = await file(c.schoolId, key);
  c.commit!.push(() => unlink(f));
}
