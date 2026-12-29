export default {
  content: ["./index.html", "./src/**/*.jsx"],
  theme: {
    // em breakpoints follow the visitor's text-size setting.
    screens: { sm: "40em", md: "48em", lg: "64em", xl: "80em" },
    extend: {
      // Design tokens (see DESIGN.md)
      colors: {
        navy: { DEFAULT: "#0C1E4A", deep: "#071232" },
        gold: { DEFAULT: "#E5AC24", soft: "#FBF0D3" },
        surface: "#F2F3F6",
      },
      borderRadius: { lg: "0.875rem", xl: "1.25rem", "2xl": "1.5rem", "3xl": "2rem" },
      boxShadow: { float: "0 24px 48px -20px rgb(12 30 74 / 0.28)" },
      fontFamily: {
        sans: ["Instrument Sans", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["Instrument Sans", "system-ui", "sans-serif"],
      },
      fontSize: {
        xs: ["0.8125rem", "1.6"],
        sm: ["0.9375rem", "1.6"],
        base: ["1rem", "1.6"],
        lg: ["clamp(1.0625rem, 1.02rem + 0.2vw, 1.1875rem)", "1.6"],
        xl: ["1.25rem", "1.4"],
        "2xl": ["clamp(1.375rem, 1.29rem + 0.4vw, 1.625rem)", "1.3"],
        "3xl": ["clamp(1.625rem, 1.42rem + 0.9vw, 2.25rem)", "1.25"],
        "4xl": ["clamp(2rem, 1.66rem + 1.5vw, 3rem)", "1.15"],
        display: ["clamp(2.25rem, 1.57rem + 3vw, 4rem)", "1.1"],
      },
    },
  },
};
