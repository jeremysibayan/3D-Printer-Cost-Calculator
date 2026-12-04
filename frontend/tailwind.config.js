/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
/* Ensure that existing css files and components are not overridden */
   corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        primary: "#0e9594",
        secondary: "#127475",
        background: "#1f292e",
      },
    },
  },
  plugins: [],
  //plugins: [require("tailwindcss-animate")] if ui components use animate classes
};