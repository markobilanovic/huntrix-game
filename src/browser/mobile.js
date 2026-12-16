"use strict";

Skyway.setupMobile = function() {
  const mobileInput = matchMedia(navigator.maxTouchPoints > 0
    ? "(pointer: coarse), (hover: none)" : "(pointer: coarse)");
  const isMobile = () => mobileInput.matches;
  const updateLayout = () => document.documentElement.classList.toggle("mobile", isMobile());
  updateLayout();
  mobileInput.addEventListener("change", updateLayout);

  const canFullscreen = () => document.fullscreenEnabled && !!document.documentElement.requestFullscreen;
  const fullscreenButton = document.getElementById("fullscreen");
  function updateFullscreenButton() {
    fullscreenButton.hidden = !canFullscreen();
    const label = document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen";
    fullscreenButton.setAttribute("aria-label", label);
    fullscreenButton.title = label;
  }
  fullscreenButton.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (canFullscreen()) await document.documentElement.requestFullscreen({navigationUI:"hide"});
    } catch {
      // Keep the game playable if the browser declines fullscreen.
    }
  };
  updateFullscreenButton();
  document.addEventListener("fullscreenchange", updateFullscreenButton);
  let locked = false;
  async function enterLandscape() {
    document.removeEventListener("pointerup", beginMobilePlay, true);
    try {
      if (!document.fullscreenElement && canFullscreen()) {
        await document.documentElement.requestFullscreen({navigationUI:"hide"});
      }
      if (screen.orientation?.lock) {
        await screen.orientation.lock("landscape");
        locked = true;
      }
    } catch {
      // The rotated layout also works in a browser tab and with rotation locked.
    }
  }

  // A touch grants fullscreen permission on release. Keep menus usable before play.
  function beginMobilePlay(event) {
    if (!isMobile() || !event.target.closest(".touch button, .hero, canvas")) return;
    enterLandscape();
  }
  if (screen.orientation?.lock) document.addEventListener("pointerup", beginMobilePlay, true);
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && locked) {
      screen.orientation.unlock();
      locked = false;
    }
  });

  return {isMobile, canFullscreen, enterLandscape};
};
