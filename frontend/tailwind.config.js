/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        pine: { DEFAULT: "#0F3D33", soft: "#1B5E4B", wash: "#E4EEE9" },
        saffron: { DEFAULT: "#E8A317", wash: "#FBF0D4" },
        paper: "#F6F7F3",
        ink: "#16231F",
        line: "#DCE2DC",
        muted: "#5F6F68",
        danger: { DEFAULT: "#B3412E", wash: "#F8E6E1" },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "system-ui", "sans-serif"],
        body: ['"DM Sans"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
