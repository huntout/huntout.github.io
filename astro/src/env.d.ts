/// <reference types="astro/client" />

// `align` is obsolete in HTML5 but browsers still honour it for images, and the
// theme styles `img[align=right]` (see src/styles/_content.scss), so keep the
// attribute and widen Astro's JSX types for it.
declare namespace astroHTML.JSX {
  interface ImgHTMLAttributes {
    align?: 'left' | 'right' | 'top' | 'middle' | 'bottom';
  }
}
