/** Preflight is off so the original hand-tuned design CSS (legacy.css) renders exactly as before. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  corePlugins: { preflight: false },
  theme: { extend: {} },
}
