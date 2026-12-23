const { core, event, mpv, utils, console } = iina;

// built by ./build.sh; the API can't tell where the plugin is installed
const NIGHTSHIFT = [
  "night-shift.iinaplugin-dev", // symlinked for development
  "cz.zbytovsky.iina-night-shift.iinaplugin", // installed
]
  .map(
    (dir) =>
      `~/Library/Application Support/com.colliderli.iina/plugins/${dir}/bin/nightshift`,
  )
  .find((path) => utils.fileInPath(path));
const RESTORE_DELAY_MS = 20000;

let turnedOffByUs = false;
let restoreTimer = null;
let windowClosed = false;
let queue = Promise.resolve(); // nightshift calls must not overlap

async function nightshift(command) {
  const { status, stdout, stderr } = await utils.exec(NIGHTSHIFT, [command]);
  if (status !== 0) throw new Error(`nightshift ${command}: ${stderr}`);
  return stdout.trim();
}

function enqueue(task) {
  queue = queue.then(task).catch((e) => console.error(String(e)));
}

function isWatching() {
  return (
    !windowClosed &&
    core.window.fullscreen === true &&
    !core.status.idle &&
    !mpv.getFlag("pause")
  );
}

function cancelRestore() {
  if (restoreTimer !== null) clearTimeout(restoreTimer);
  restoreTimer = null;
}

function turnOff() {
  enqueue(async () => {
    if (turnedOffByUs || !isWatching()) return;
    if ((await nightshift("status")) !== "on") return;
    await nightshift("off");
    turnedOffByUs = true;
  });
}

function restore() {
  cancelRestore();
  enqueue(async () => {
    if (!turnedOffByUs) return;
    await nightshift("on");
    turnedOffByUs = false;
  });
}

function update() {
  if (isWatching()) {
    cancelRestore();
    turnOff();
  } else if (restoreTimer === null) {
    restoreTimer = setTimeout(restore, RESTORE_DELAY_MS);
  }
}

if (NIGHTSHIFT) {
  event.on("mpv.pause.changed", update);
  event.on("mpv.idle-active.changed", update);
  event.on("iina.window-fs.changed", update);
  event.on("iina.file-loaded", () => {
    windowClosed = false;
    update();
  });
  // closing the window restores immediately, without the delay
  event.on("iina.window-will-close", () => {
    windowClosed = true;
    restore();
  });
} else {
  console.error("bin/nightshift not found: run build.sh");
  core.osd("Chybí bin/nightshift, spusť build.sh");
}
