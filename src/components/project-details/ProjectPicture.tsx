// A project's picture in a frame of the shape given by `frame`, a class such as `aspect-[16/10]`. The top is kept when
// it is cut to the frame, since that is where an app's page starts. The site is a static export, so a plain image is
// used: the image component would only serve the same file.
export function ProjectPicture({ src, alt, frame }: { src: string; alt: string; frame: string }) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`${frame} w-full rounded-lg border border-smoke/15 object-cover object-top`}
    />
  );
}
