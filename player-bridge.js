// Runs in the page's main world. No access to the helper's settings or storage.
(() => {
  "use strict";
  if (location.hostname !== "pc.kmelearning.com" || window.top !== window) return;
  const bind = "kme-learning-navigator-background-on";
  const unbind = "kme-learning-navigator-background-off";
  const attached = new WeakSet();

  document.addEventListener(bind, (event) => {
    const video = event.target;
    if (!(video instanceof HTMLVideoElement) || !video.matches(".wmy-video .prism-player video") ||
        attached.has(video) || Object.hasOwn(video, "pause")) return;
    const pause = video.pause;
    const guard = function (...args) {
      const trigger = window.event;
      // Limit this to the two synchronous KME course callbacks. In particular
      // preserve native controls, user input, dialogs and unrelated players.
      if (this === video && video.isConnected && document.hidden && !video.ended &&
          trigger?.isTrusted && (trigger.type === "visibilitychange" ||
            (trigger.type === "play" && trigger.target === video)) &&
          !document.querySelector('[role="dialog"]:not([hidden]):not([aria-hidden="true"])') &&
          /\bCourse\.[\w-]+\.chunk\.js\b/.test(new Error().stack || "")) return;
      return Reflect.apply(pause, this, args);
    };
    try {
      Object.defineProperty(video, "pause", { configurable: true, writable: true, value: guard });
    } catch {
      return; // An incompatible player keeps its original behavior.
    }
    attached.add(video);
    video.addEventListener(unbind, () => {
      if (video.pause === guard) delete video.pause;
      attached.delete(video);
    }, { once: true });
  }, true);
})();
