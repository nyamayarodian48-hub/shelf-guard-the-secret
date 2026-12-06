import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas)",
        fg: "var(--fg)",
        subtle: "var(--subtle)",
        bar: "var(--bar)",
        line: "var(--line)",
        btn: "var(--btn)",
        accent: "var(--accent)",
        bubble: "var(--bubble)",
        good: "var(--good)",
      },
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "system-ui", "Helvetica Neue", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
