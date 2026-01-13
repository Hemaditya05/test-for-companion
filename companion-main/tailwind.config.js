/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // backgrounds
        cream: "#F0F8FF",        // soft serene white

        // main text
        textdark: "#2E1A47",     // deep plum

        // accents
        bluegrey: "#87CEEB",     // soft sky blue
        pastelPink: "#FFC1CC",   // soft warm pink
        pastelBlue: "#E6E6FA",   // soft lavender

        // keep for compatibility (mapped into palette)
        softbrown: "#2E1A47",    // alt text / headings
        beige: "#E6E6FA",        // subtle borders / chips
      },
      borderRadius: {
        soft: "12px",
        "soft-lg": "16px",
      },
      boxShadow: {
        soft: "0 2px 8px rgba(0,0,0,0.1)",
        medium: "0 4px 12px rgba(0,0,0,0.15)",
        subtle: "0 1px 3px rgba(0,0,0,0.05)",
      },
    },
  },
  plugins: [],
};
