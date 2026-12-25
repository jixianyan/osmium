// Prism highlights everything on the page as soon as it's loaded, unless it's told not to do so in advance. That would
// change the elements before React takes them over
if (typeof window === 'object') {
  const global = window as any
  global.Prism ??= {}
  global.Prism.manual = true
}

export {}
