/** A stand-in photo in one hue: a head and shoulders on a gradient, for the stories that need a face. */
export function portrait(hue: number) {
  const light = `hsl(${hue},72%,74%)`
  const deep = `hsl(${hue + 35},58%,50%)`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${deep}"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><g fill="#fff" fill-opacity="0.9"><circle cx="48" cy="38" r="17"/><path d="M13 96c2-20 16-31 35-31s33 11 35 31z"/></g></svg>`
}
