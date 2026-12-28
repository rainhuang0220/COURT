const graphics = {
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m3 17 5-4 3 3 5-6 5 6"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4-1h8"/>',
  cases: '<path d="M3 19V5h7l2 3h9v11zM3 11h18"/>',
  audio: '<path d="M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4"/>',
  quiet: '<path d="M3 10v4m4-7v10m5-8v6m5-5 5 5m0-5-5 5"/>',
  next: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  back: '<path d="M21 12H4m6-6-6 6 6 6"/>',
  share: '<path d="M4 12v8h16v-8M12 15V3m-5 5 5-5 5 5"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  link: '<path d="m10 13 4-4M8 9l4-4a5 5 0 1 1 7 7l-3 3M16 15l-4 4a5 5 0 1 1-7-7l3-3"/>',
  clip: '<path d="M9 8h11v13H9zM15 5V3H4v13h2"/>',
  down: '<path d="M4 16v5h16v-5M12 3v13m5-5-5 5-5-5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  up: '<path d="M5 19 19 5M6 5h13v13"/>',
  retry: '<path d="M4 5v6h6M4 11a8 8 0 1 1 1 6"/>',
  tick: '<path d="m4 12 6 6L20 6"/>',
  scales: '<path d="M12 3v18m-5 0h10M4 7l8-2 8 2M5 7l-4 8h8zm14 0-4 8h8zM1 15q4 5 8 0m6 0q4 5 8 0"/>',
  github: '<path stroke="none" fill="currentColor" d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.8-.25.8-.56l-.01-2.15c-3.25.7-3.93-1.38-3.93-1.38-.54-1.36-1.3-1.72-1.3-1.72-1.06-.72.08-.71.08-.71 1.18.08 1.8 1.2 1.8 1.2 1.03 1.8 2.73 1.28 3.4.98a2.46 2.46 0 0 1 .74-1.56c-2.6-.3-5.32-1.3-5.32-5.75 0-1.28.45-2.31 1.2-3.13-.12-.3-.52-1.49.12-3.1 0 0 .97-.32 3.2 1.19a11.1 11.1 0 0 1 5.84 0c2.22-1.51 3.2-1.2 3.2-1.2.63 1.62.23 2.82.1 3.12.76.81 1.2 1.84 1.2 3.12 0 4.46-2.72 5.45-5.32 5.74.42.36.8 1.07.8 2.16l-.02 3.2c0 .31.21.67.81.55A11.6 11.6 0 0 0 12 .7Z"/>'
}
export const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">' + graphics[name] + '</svg>'
