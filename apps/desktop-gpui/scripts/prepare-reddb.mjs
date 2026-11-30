import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  access,
  mkdir,
  mkdtemp,
  readdir,
  realpath,
  rename,
  rm,
} from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const cache = join(root, ".pilot-cache");
const tag = "v1.43.10";
const base = "aa4c7f2c06ebed837be64fd68c57852d9d5b67b9";
const tree = "84ced5ccf2c7f2b07c9379bdcad1282937ffcaef";

function git(cwd, args) {
  return execFileSync("git", ["-c", "core.autocrlf=false", ...args], {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
    windowsHide: true,
  }).trim();
}

function check(checkout) {
  assert.equal(
    git(checkout, ["rev-parse", "HEAD^{tree}"]),
    tree,
    "Árvore do RedDB para o piloto"
  );
  git(checkout, ["diff", "--quiet", "HEAD", "--"]);
}

await mkdir(cache, { recursive: true });
const cachePath = await realpath(cache);
const destination = join(cachePath, "reddb");
const exists = await access(destination).then(
  () => true,
  (error) => {
    if (error.code === "ENOENT") return false;
    throw error;
  }
);
if (!exists) {
  const staging = await mkdtemp(join(cachePath, "reddb-"));
  try {
    git(staging, [
      "clone",
      "--depth=1",
      "--single-branch",
      "--branch",
      tag,
      "https://github.com/reddb-io/reddb.git",
      ".",
    ]);
    assert.equal(git(staging, ["rev-parse", "HEAD"]), base, `Commit de ${tag}`);
    const patchDir = join(root, "reddb-patches");
    const patches = (await readdir(patchDir))
      .filter((file) => file.endsWith(".patch"))
      .sort();
    git(staging, [
      "-c",
      "user.name=Red UI GPUI Pilot",
      "-c",
      "user.email=red-ui-pilot@reddb.io",
      "am",
      "--no-gpg-sign",
      ...patches.map((file) => join(patchDir, file)),
    ]);
    check(staging);
    await rename(staging, destination);
  } finally {
    if (dirname(staging) === cachePath) {
      await rm(staging, {
        recursive: true,
        force: true,
        maxRetries: 3,
        retryDelay: 150,
      });
    }
  }
}
check(destination);
console.log(`RedDB ${tag} · base ${base} · árvore ${tree}`);
