/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        soil: {
          50: "#f6f4ee",
          100: "#e9e3d3",
          600: "#7c5c33",
          700: "#63481f",
          800: "#4a3617",
        },
        // Brand greens — matched to agripilot.ai (deep forest + muted sage)
        leaf: {
          50: "#eef3ef",
          100: "#d6e2d8",
          200: "#b3c9b8",
          500: "#4f7a5e",
          600: "#3b6248",
          700: "#2c4a38",
          800: "#22392b",
        },
        // Muted sage green used on the site's nav bands
        sage: {
          200: "#c3d0c6",
          300: "#9fb3a4",
          500: "#6d8778",
          600: "#5b7566",
        },
        // Brand accent — amber/orange from the logo & active menu
        accent: {
          100: "#fbeccd",
          400: "#eeb055",
          500: "#e59a30",
          600: "#cf8420",
        },
      },
    },
  },
  plugins: [],
};
