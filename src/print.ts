interface PrintJobPayload {
  title: string;
  bodyHtml: string;
  styleVariant?: "notion" | "compact" | "source";
  ui: {
    actionTitle: string;
    actionHint: string;
    actionButton: string;
  };
}

function tokenFromHash(): string {
  return (window.location.hash || "").replace(/^#/, "").trim();
}

async function getJob(token: string): Promise<PrintJobPayload | null> {
  const response = await chrome.runtime.sendMessage({ type: "GET_PRINT_JOB", token }) as
    | { ok: true; job: PrintJobPayload | null }
    | { ok: false; error: string };
  if (!response.ok) return null;
  return response.job;
}

async function deleteJob(token: string): Promise<void> {
  await chrome.runtime.sendMessage({ type: "DELETE_PRINT_JOB", token });
}

function doPrint(): void {
  window.focus();
  window.print();
}

function setupAutoPrint(): void {
  const timers: number[] = [];
  let completed = false;

  const clearAll = (): void => {
    while (timers.length > 0) {
      const id = timers.pop();
      if (typeof id === "number") {
        window.clearTimeout(id);
      }
    }
  };

  const attempt = (): void => {
    if (completed) return;
    doPrint();
  };

  window.addEventListener("beforeprint", () => {
    completed = true;
    clearAll();
  }, { once: true });

  window.addEventListener("afterprint", () => {
    completed = true;
    clearAll();
  }, { once: true });

  window.addEventListener("focus", attempt, { once: true });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      attempt();
    }
  }, { once: true });

  timers.push(window.setTimeout(attempt, 120));
  timers.push(window.setTimeout(attempt, 550));
  timers.push(window.setTimeout(attempt, 1200));
  timers.push(window.setTimeout(attempt, 2200));
}

async function waitForRenderReady(timeoutMs = 1600): Promise<void> {
  const imagePromises = Array.from(document.images).map((img) => {
    if (img.complete) return Promise.resolve();
    return new Promise<void>((resolve) => {
      img.addEventListener("load", () => resolve(), { once: true });
      img.addEventListener("error", () => resolve(), { once: true });
    });
  });

  const fontsPromise =
    "fonts" in document
      ? (document.fonts.ready.then(() => undefined).catch(() => undefined))
      : Promise.resolve();

  await Promise.race([
    Promise.all([...imagePromises, fontsPromise]).then(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs))
  ]);
}

async function run(): Promise<void> {
  const token = tokenFromHash();
  if (!token) return;

  const job = await getJob(token);
  if (!job) return;

  document.title = job.title;
  document.body.dataset.printStyle = job.styleVariant ?? "notion";
  const contentRoot = document.getElementById("contentRoot");
  const printTitle = document.getElementById("printTitle");
  const printHint = document.getElementById("printHint");
  const printBtn = document.getElementById("printBtn") as HTMLButtonElement | null;
  if (contentRoot) contentRoot.innerHTML = job.bodyHtml;
  if (printTitle) printTitle.textContent = job.ui.actionTitle;
  if (printHint) printHint.textContent = job.ui.actionHint;
  if (printBtn) {
    printBtn.textContent = job.ui.actionButton;
    printBtn.addEventListener("click", doPrint);
  }

  await deleteJob(token);

  await waitForRenderReady();
  setupAutoPrint();
}

void run();
