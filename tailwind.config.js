/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html","./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "background":"#fcf8fb","on-surface":"#1b1b1d","surface":"#fcf8fb",
        "surface-container-low":"#f6f3f5","surface-container":"#f0edef",
        "surface-container-high":"#eae7ea","surface-container-highest":"#e5e2e4",
        "on-surface-variant":"#46464d","outline-variant":"#c6c6ce","outline":"#76767e",
        "primary":"#000000","on-primary":"#ffffff","primary-container":"#141a32",
        "secondary":"#79591d","on-secondary":"#ffffff",
        "secondary-container":"#fdd089","on-secondary-container":"#78581c",
        "tertiary-container":"#2c1603","on-tertiary-container":"#a17d61",
        "inverse-surface":"#303032","error":"#ba1a1a",
      },
      fontFamily: {
        // English fonts
        "display": ["'Playfair Display'","serif"],
        "body":    ["'Inter'","sans-serif"],
        // Arabic fonts
        "ar-body": ["'Cairo'","'Tajawal'","sans-serif"],
        "ar-display": ["'Cairo'","sans-serif"],
      },
      spacing: {
        "gutter":"32px","margin-mobile":"20px","section-gap":"128px",
        "container-max":"1440px","margin-desktop":"64px",
      },
    },
  },
  plugins: [],
}
