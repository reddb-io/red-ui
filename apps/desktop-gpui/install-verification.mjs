import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFile, copyFile, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

function powershell(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", ...args],
      {
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
        signal: AbortSignal.timeout(30_000),
      }
    );
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (data) => {
      stdout += data;
    });
    child.stderr.setEncoding("utf8").on("data", (data) => {
      stderr += data;
    });
    child.once("error", reject);
    child.once("close", (code) => {
      if (code === 0) resolve(stdout);
      else
        reject(
          new Error(
            `Instalação GPUI encerrou (${code}) · ${args[0]} · ${stderr.trim() || stdout.trim()}`
          )
        );
    });
  });
}

function quote(text) {
  return "'" + text.replaceAll("'", "''") + "'";
}

function command(text) {
  return powershell([
    "-EncodedCommand",
    Buffer.from(text, "utf16le").toString("base64"),
  ]);
}

async function hash(file) {
  return createHash("sha256")
    .update(await readFile(file))
    .digest("hex");
}

function runInstaller(executable, destination, operation) {
  return new Promise((resolve, reject) => {
    const child = spawn(executable, ["/S", destination], {
      // NSIS reads the unquoted absolute path at the end of the command line.
      argv0: `"${executable}"`,
      windowsVerbatimArguments: true,
      windowsHide: true,
      stdio: "ignore",
      signal: AbortSignal.timeout(120_000),
    });
    child.once("error", reject);
    child.once("close", (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`${operation} encerrou (${code ?? signal}).`));
    });
  });
}

export async function verifyInstallation({
  installer,
  run,
  desktop,
  api,
  wireUrl,
}) {
  const protocol = "red-ui-gpui-pilot";
  const installed = join(run, "installed-desktop");
  const executable = join(installed, "reddb-gpui-sql.exe");
  const uninstaller = join(installed, "Uninstall.exe");
  const privateProfile = join(run, "installed-profile");
  const registryPath = quote("Software\\Classes\\" + protocol);
  const schemeExists = async () =>
    (
      await command(
        `$key = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey(${registryPath}); if ($null -ne $key) { [Console]::Write('registered'); $key.Close() }`
      )
    ).trim() === "registered";

  assert.ok(
    !(await schemeExists()),
    "Desinstale o piloto existente neste usuário antes de testar o instalador."
  );
  const desktopHash = await hash(desktop);
  const installerSha256 = await hash(installer);
  const install = (operation) =>
    runInstaller(installer, `/D=${installed}`, operation);
  try {
    await install("Instalação GPUI");
    assert.equal(await hash(executable), desktopHash);
    assert.ok(await schemeExists(), "registro do protocolo no Windows");

    await appendFile(executable, "fixture for binary update");
    assert.notEqual(await hash(executable), desktopHash);
    await install("Atualização GPUI");
    assert.equal(await hash(executable), desktopHash);

    const target = new URL(`${protocol}://workspace`);
    target.searchParams.set("cs", api);
    target.searchParams.set("wire", wireUrl);
    target.searchParams.set("to", "/c/verification_documents/p/json");
    await command(
      `$env:LOCALAPPDATA = ${quote(privateProfile)}; Start-Process -FilePath ${quote(target.href)} -WindowStyle Hidden`
    );

    const snapshot = join(
      privateProfile,
      "RedDB",
      "Red UI GPUI Pilot",
      "reddb-connections.workspace.json"
    );
    const deadline = Date.now() + 20_000;
    for (;;) {
      if (existsSync(snapshot)) {
        const workspace = JSON.parse(await readFile(snapshot, "utf8"));
        if (
          workspace.navigation?.active === "verification_documents" &&
          workspace.navigation.tabs.some(
            (item) =>
              item.name === "verification_documents" && item.renderer === "json"
          )
        )
          break;
      }
      assert.ok(
        Date.now() < deadline,
        "O protocolo do Windows não abriu a coleção na instalação GPUI."
      );
      await delay(100);
    }
  } finally {
    await command(
      `@(Get-Process -Name reddb-gpui-sql -ErrorAction SilentlyContinue) | Where-Object { $_.Path -eq ${quote(executable)} } | ForEach-Object { $_.Kill(); $_.WaitForExit() }; exit 0`
    );
    if (existsSync(uninstaller)) {
      const temporary = join(run, "uninstall-gpui.exe");
      await copyFile(uninstaller, temporary);
      await runInstaller(temporary, `_?=${installed}`, "Desinstalação GPUI");
    }
  }
  assert.ok(
    !existsSync(executable) &&
      !existsSync(uninstaller) &&
      !(await schemeExists())
  );
  assert.equal(await hash(installer), installerSha256);
  return {
    installed: true,
    updated: true,
    openedByWindowsProtocol: true,
    removed: true,
    installerSha256,
    installedDesktopSha256: desktopHash,
  };
}
