import { REPO_URL } from "./links.ts";

// The video is stored on the v1.0.0 release, so it does not make the repository bigger.
// website.yml copies it next to the site, because Safari may not play it straight from the release.
const VIDEO_URL = import.meta.env.DEV
  ? `${REPO_URL}/releases/download/v1.0.0/demo.mp4`
  : `${import.meta.env.BASE_URL}demo.mp4`;

export function DemoVideo() {
  const folder = import.meta.env.BASE_URL;
  return (
    <section className="page demo" aria-labelledby="demo-title">
      <h2 id="demo-title">See how it works</h2>
      <p>An 80-second tour with voice and captions.</p>
      {/* preload="none" means nobody downloads the video until they press play. */}
      <video controls playsInline preload="none" width={1920} height={1080} poster={`${folder}demo-poster.jpg`}>
        <source src={VIDEO_URL} type="video/mp4" />
        <track default kind="captions" srcLang="en" label="English" src={`${folder}demo.vtt`} />
        <a href={VIDEO_URL}>Download the video</a>
      </video>
    </section>
  );
}
