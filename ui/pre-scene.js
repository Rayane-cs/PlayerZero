import "./pre-scene.css";

const TRANSITION_FALLBACK_MS = 1000;
const PLAYBACK_START_TIMEOUT_MS = 15000;

export function createPreScene({ onComplete }) {
  const root = document.createElement("main");
  root.id = "player-zero-pre-scene";
  root.className = "pre-scene";
  root.innerHTML = `
    <video class="pre-scene-video" poster="/assets/pre_scene-poster.jpg" playsinline preload="auto" aria-hidden="true">
      <source src="/assets/pre_scene.webm" type='video/webm; codecs="vp9, opus"'>
      <source src="/assets/pre_scene-vp8.webm" type='video/webm; codecs="vp8, vorbis"'>
    </video>
    <div class="pre-scene-actions">
      <button class="pre-scene-play pre-scene-action" type="button">PLAY</button>
      <button class="pre-scene-skip pre-scene-action" type="button">SKIP</button>
    </div>
    <p class="pre-scene-status" role="status" aria-live="polite" hidden></p>
  `;

  const video = root.querySelector(".pre-scene-video");
  const playButton = root.querySelector(".pre-scene-play");
  const skipButton = root.querySelector(".pre-scene-skip");
  const status = root.querySelector(".pre-scene-status");
  let transitioning = false;
  let cleanupTimer = 0;

  function showPlaybackError(message, error) {
    if (error) console.error("Could not play the opening video.", error);
    status.textContent = message;
    status.hidden = false;
    playButton.hidden = false;
    playButton.disabled = false;
  }

  async function playVideo() {
    if (transitioning) return;
    status.hidden = true;
    playButton.disabled = true;
    if (video.error) video.load();

    let playbackTimer = 0;
    try {
      await Promise.race([
        video.play(),
        new Promise((_, reject) => {
          playbackTimer = window.setTimeout(
            () => reject(new Error("Video playback did not start in time.")),
            PLAYBACK_START_TIMEOUT_MS,
          );
        }),
      ]);
      playButton.hidden = true;
    } catch (error) {
      showPlaybackError("The opening video could not be played. Try again.", error);
    } finally {
      window.clearTimeout(playbackTimer);
    }
  }

  function removeRoot() {
    window.clearTimeout(cleanupTimer);
    root.remove();
  }

  function transitionToMenu() {
    if (transitioning) return;
    transitioning = true;
    video.pause();
    root.inert = true;
    root.classList.add("is-transitioning");
    root.addEventListener("transitionend", (event) => {
      if (event.target === root && event.propertyName === "opacity") removeRoot();
    });
    cleanupTimer = window.setTimeout(removeRoot, TRANSITION_FALLBACK_MS);
    onComplete();
  }

  playButton.addEventListener("click", playVideo);
  skipButton.addEventListener("click", transitionToMenu);
  video.addEventListener("error", () => {
    showPlaybackError("The opening video could not be loaded. Try again.");
  });
  video.addEventListener("ended", transitionToMenu, { once: true });
  document.body.append(root);
  playButton.focus();
}
