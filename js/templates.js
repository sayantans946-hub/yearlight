/* Curated templates, typography, ink palettes, wishes, and gift voucher presets */
window.YEARLIGHT_DATA = (function () {
  const RATIOS = {
    landscape: { id: "landscape", label: "Landscape (3:2)", width: 1500, height: 1000, cssRatio: "3 / 2", wrapClass: "" },
    square:    { id: "square",    label: "Square (1:1)",    width: 1200, height: 1200, cssRatio: "1 / 1", wrapClass: "ratio-square" },
    portrait:  { id: "portrait",  label: "Portrait (4:5)",  width: 1080, height: 1350, cssRatio: "4 / 5", wrapClass: "ratio-portrait" }
  };

  const TEMPLATES = [
    {
      id: "midnight-gala",
      name: "Midnight Gala",
      category: "illustrated",
      tag: "Fireworks",
      image: "assets/midnight-gala.jpg",
      isDark: true,
      bgBase: "#0C1520",
      insideBg: "#FAF6EE",
      insideInk: "#1C1917",
      insideAccent: "#9E742F",
      defaultInk: "#EAD19B",
      defaultSubInk: "#D9CCA8",
      defaultAccent: "#D4AF6A",
      defaultFrame: "hairline",
      defaultFont: "cormorant",
      defaultSeal: "burgundy",
      safeWidth: 0.62,
      centerY: 0.56,
      envelope: { main: "#1C2938", shade: "#16212E", bottom: "#131D28", flap: "#223244", dark: "#0F1722" },
      swatchBg: "url('assets/midnight-gala.jpg')"
    },
    {
      id: "botanical-ivory",
      name: "Botanical Ivory",
      category: "illustrated",
      tag: "Watercolor",
      image: "assets/botanical-ivory.jpg",
      isDark: false,
      bgBase: "#F7F3EB",
      insideBg: "#FBF9F4",
      insideInk: "#1E2B24",
      insideAccent: "#7A8C72",
      defaultInk: "#1E3128",
      defaultSubInk: "#4E5C52",
      defaultAccent: "#A68443",
      defaultFrame: "none",
      defaultFont: "playfair",
      defaultSeal: "emerald",
      safeWidth: 0.54,
      centerY: 0.50,
      envelope: { main: "#EDE8DE", shade: "#E4DDD0", bottom: "#DDD5C6", flap: "#F5F1E9", dark: "#CFC6B5" },
      swatchBg: "url('assets/botanical-ivory.jpg')"
    },
    {
      id: "emerald-deco",
      name: "Emerald Deco",
      category: "illustrated",
      tag: "Art Deco",
      image: "assets/emerald-deco.jpg",
      isDark: true,
      bgBase: "#16352C",
      insideBg: "#F8F5EE",
      insideInk: "#163028",
      insideAccent: "#A6823B",
      defaultInk: "#ECD293",
      defaultSubInk: "#CFE0D6",
      defaultAccent: "#D1AD5F",
      defaultFrame: "none",
      defaultFont: "cinzel",
      defaultSeal: "gold",
      safeWidth: 0.58,
      centerY: 0.50,
      envelope: { main: "#1C3F34", shade: "#16342B", bottom: "#132C24", flap: "#234C3F", dark: "#0E221C" },
      swatchBg: "url('assets/emerald-deco.jpg')"
    },
    {
      id: "crimson-lantern",
      name: "Crimson Lantern",
      category: "illustrated",
      tag: "Festive",
      image: "assets/crimson-lantern.jpg",
      isDark: true,
      bgBase: "#5A191E",
      insideBg: "#FBF6EE",
      insideInk: "#321617",
      insideAccent: "#9E742F",
      defaultInk: "#F0D39A",
      defaultSubInk: "#EED7CF",
      defaultAccent: "#D8B165",
      defaultFrame: "none",
      defaultFont: "cormorant",
      defaultSeal: "gold",
      safeWidth: 0.62,
      centerY: 0.50,
      envelope: { main: "#682026", shade: "#581A1F", bottom: "#4B151A", flap: "#78262D", dark: "#3D1014" },
      swatchBg: "url('assets/crimson-lantern.jpg')"
    },
    {
      id: "alpine-dawn",
      name: "Alpine Dawn",
      category: "illustrated",
      tag: "Watercolor",
      image: "assets/alpine-dawn.jpg",
      isDark: false,
      bgBase: "#F8F1EA",
      insideBg: "#FCFAF6",
      insideInk: "#272C33",
      insideAccent: "#B38A62",
      defaultInk: "#2B323C",
      defaultSubInk: "#61646B",
      defaultAccent: "#B3874E",
      defaultFrame: "hairline",
      defaultFont: "lora",
      defaultSeal: "midnight",
      safeWidth: 0.64,
      centerY: 0.40,
      envelope: { main: "#EDE4DA", shade: "#E3D9CD", bottom: "#DACFBF", flap: "#F5EFE7", dark: "#C8BBA9" },
      swatchBg: "url('assets/alpine-dawn.jpg')"
    },
    {
      id: "champagne-blush",
      name: "Champagne Blush",
      category: "illustrated",
      tag: "Rose Foil",
      image: "assets/champagne-blush.jpg",
      isDark: false,
      bgBase: "#F9F1EC",
      insideBg: "#FDF9F6",
      insideInk: "#352623",
      insideAccent: "#B57F6E",
      defaultInk: "#3D2A26",
      defaultSubInk: "#765D56",
      defaultAccent: "#BA856E",
      defaultFrame: "hairline",
      defaultFont: "script",
      defaultSeal: "burgundy",
      safeWidth: 0.62,
      centerY: 0.50,
      envelope: { main: "#F1E3DC", shade: "#E7D6CE", bottom: "#DECBC1", flap: "#F7ECE6", dark: "#CFB8AC" },
      swatchBg: "url('assets/champagne-blush.jpg')"
    },
    {
      id: "atelier-cream",
      name: "Atelier Cream",
      category: "letterpress",
      tag: "Letterpress",
      procedural: "cream",
      isDark: false,
      bgBase: "#F6F0E4",
      insideBg: "#FCF8F1",
      insideInk: "#1C1917",
      insideAccent: "#9E742F",
      defaultInk: "#1C1917",
      defaultSubInk: "#5F564D",
      defaultAccent: "#A67C32",
      defaultFrame: "double",
      defaultFont: "cormorant",
      defaultSeal: "burgundy",
      safeWidth: 0.66,
      centerY: 0.50,
      envelope: { main: "#EDE4D5", shade: "#E2D7C5", bottom: "#D8CCB7", flap: "#F5EEE1", dark: "#C8BA9F" },
      swatchBg: "radial-gradient(circle at 30% 25%, #FCF8F1, #EFE6D6)"
    },
    {
      id: "noir-celestial",
      name: "Noir Celestial",
      category: "letterpress",
      tag: "Constellation",
      procedural: "noir",
      isDark: true,
      bgBase: "#141312",
      insideBg: "#F7F3EC",
      insideInk: "#1C1917",
      insideAccent: "#A67C32",
      defaultInk: "#E8CD91",
      defaultSubInk: "#BDB5A8",
      defaultAccent: "#C9A154",
      defaultFrame: "deco",
      defaultFont: "cinzel",
      defaultSeal: "gold",
      safeWidth: 0.64,
      centerY: 0.50,
      envelope: { main: "#23211F", shade: "#1A1817", bottom: "#161413", flap: "#2C2927", dark: "#0F0E0D" },
      swatchBg: "radial-gradient(circle at 50% 40%, #262320, #121110)"
    },
    {
      id: "burgundy-seal",
      name: "Merlot Velvet",
      category: "letterpress",
      tag: "Classic",
      procedural: "merlot",
      isDark: true,
      bgBase: "#4C1D22",
      insideBg: "#FBF6EF",
      insideInk: "#301719",
      insideAccent: "#8F662B",
      defaultInk: "#F0D5A1",
      defaultSubInk: "#DFC3BC",
      defaultAccent: "#D1AA61",
      defaultFrame: "double",
      defaultFont: "playfair",
      defaultSeal: "gold",
      safeWidth: 0.64,
      centerY: 0.50,
      envelope: { main: "#582228", shade: "#4B1B20", bottom: "#3E161A", flap: "#66282F", dark: "#301014" },
      swatchBg: "radial-gradient(circle at 40% 30%, #63272E, #3E1519)"
    },
    {
      id: "sage-linen",
      name: "Sage Linen",
      category: "letterpress",
      tag: "Minimal",
      procedural: "sage",
      isDark: true,
      bgBase: "#435346",
      insideBg: "#F8F6F0",
      insideInk: "#232E25",
      insideAccent: "#7A8C72",
      defaultInk: "#F7F2E8",
      defaultSubInk: "#D9DFD5",
      defaultAccent: "#DEC792",
      defaultFrame: "hairline",
      defaultFont: "lora",
      defaultSeal: "gold",
      safeWidth: 0.66,
      centerY: 0.50,
      envelope: { main: "#4D5F50", shade: "#425245", bottom: "#38463A", flap: "#576B5A", dark: "#2D382F" },
      swatchBg: "radial-gradient(circle at 35% 25%, #566959, #39473B)"
    }
  ];

  const FONTS = [
    {
      id: "cormorant",
      name: "Editorial Serif",
      sample: "Happy 2027",
      displayFamily: '"Cormorant Garamond", Georgia, serif',
      displayWeight: 600,
      displayStyle: "normal",
      yearFamily: '"Cormorant Garamond", Georgia, serif',
      yearStyle: "italic",
      yearWeight: 500,
      bodyFamily: '"DM Sans", sans-serif',
      insideFamily: '"Cormorant Garamond", Georgia, serif',
      sampleCss: '"Cormorant Garamond", serif',
      tracking: 0.015,
      scaleFactor: 1.12
    },
    {
      id: "playfair",
      name: "Heirloom Display",
      sample: "Happy 2027",
      displayFamily: '"Playfair Display", Georgia, serif',
      displayWeight: 500,
      displayStyle: "italic",
      yearFamily: '"Playfair Display", Georgia, serif',
      yearStyle: "normal",
      yearWeight: 600,
      bodyFamily: '"DM Sans", sans-serif',
      insideFamily: '"Lora", Georgia, serif',
      sampleCss: '"Playfair Display", serif',
      tracking: 0.0,
      scaleFactor: 0.96
    },
    {
      id: "script",
      name: "Calligraphy",
      sample: "Happy 2027",
      displayFamily: '"Great Vibes", cursive',
      displayWeight: 400,
      displayStyle: "normal",
      yearFamily: '"Cormorant Garamond", Georgia, serif',
      yearStyle: "normal",
      yearWeight: 500,
      bodyFamily: '"DM Sans", sans-serif',
      insideFamily: '"Cormorant Garamond", Georgia, serif',
      sampleCss: '"Great Vibes", cursive',
      tracking: 0.01,
      scaleFactor: 1.24
    },
    {
      id: "cinzel",
      name: "Engraved Roman",
      sample: "HAPPY 2027",
      displayFamily: '"Cinzel", Georgia, serif',
      displayWeight: 500,
      displayStyle: "normal",
      yearFamily: '"Cinzel", Georgia, serif',
      yearStyle: "normal",
      yearWeight: 600,
      bodyFamily: '"DM Sans", sans-serif',
      insideFamily: '"Lora", Georgia, serif',
      sampleCss: '"Cinzel", serif',
      tracking: 0.09,
      scaleFactor: 0.80,
      uppercase: true
    },
    {
      id: "lora",
      name: "Warm Literary",
      sample: "Happy 2027",
      displayFamily: '"Lora", Georgia, serif',
      displayWeight: 500,
      displayStyle: "normal",
      yearFamily: '"Lora", Georgia, serif',
      yearStyle: "italic",
      yearWeight: 500,
      bodyFamily: '"DM Sans", sans-serif',
      insideFamily: '"Lora", Georgia, serif',
      sampleCss: '"Lora", serif',
      tracking: 0.005,
      scaleFactor: 0.96
    },
    {
      id: "sans",
      name: "Modern Minimal",
      sample: "Happy 2027",
      displayFamily: '"DM Sans", sans-serif',
      displayWeight: 500,
      displayStyle: "normal",
      yearFamily: '"DM Sans", sans-serif',
      yearStyle: "normal",
      yearWeight: 400,
      bodyFamily: '"DM Sans", sans-serif',
      insideFamily: '"DM Sans", sans-serif',
      sampleCss: '"DM Sans", sans-serif',
      tracking: -0.025,
      scaleFactor: 0.92
    }
  ];

  const INK_SWATCHES = [
    { name: "Champagne Gold", value: "#EAD19B", foil: true },
    { name: "Antique Brass",  value: "#A67C32", foil: true },
    { name: "Warm Ivory",     value: "#F8F3E8", foil: false },
    { name: "Espresso Ink",   value: "#1C1917", foil: false },
    { name: "Deep Pine",      value: "#1E3A2F", foil: false },
    { name: "Merlot",         value: "#6C2426", foil: false },
    { name: "Rose Gold",      value: "#D8A390", foil: true }
  ];

  const SEAL_COLORS = [
    { id: "burgundy", name: "Wax Burgundy", base: "#7C2D2B", light: "#A3413E", rim: "#4E1918", text: "#F4E0B8" },
    { id: "gold",     name: "Antique Gold", base: "#A97E34", light: "#D4AE62", rim: "#6E4F1B", text: "#FFF8E6" },
    { id: "emerald",  name: "Forest Pine",  base: "#214436", light: "#356652", rim: "#142A21", text: "#EFE0B9" },
    { id: "midnight", name: "Ink Slate",    base: "#263242", light: "#3F5066", rim: "#151D27", text: "#EAD9B2" }
  ];

  const WISH_CATEGORIES = [
    {
      id: "warm",
      label: "Family",
      wishes: [
        "May 2027 fill our home with quiet mornings, shared tables, good health, and memories worth framing.",
        "Grateful for every laugh and steady hand this past year brought. Wishing you warmth, peace, and joy ahead.",
        "Here is to another year of coming home to the people who matter most. Happy New Year with all my love."
      ]
    },
    {
      id: "friends",
      label: "Friends",
      wishes: [
        "Here's to late-night chai, spontaneous detours, bold plans, and keeping our favorite inside jokes alive in 2027.",
        "Thank you for making ordinary days unforgettable. May this new year bring big wins and even bigger adventures.",
        "New calendar, same unstoppable crew. Wishing you a joyful, ridiculous, and deeply rewarding 2027."
      ]
    },
    {
      id: "romantic",
      label: "Love",
      wishes: [
        "Every chapter with you is my favorite one. Here is to slow Sundays, new horizons, and another bright year together.",
        "Thank you for being my calm in the noise and my favorite adventure. Happy New Year, my love.",
        "I am endlessly glad I get to step into 2027 holding your hand."
      ]
    },
    {
      id: "work",
      label: "Colleagues",
      wishes: [
        "Thank you for your thoughtful collaboration and steady spirit throughout the year. Wishing you a calm and thriving 2027.",
        "Warmest wishes to you and your family for good health, fresh momentum, and well-earned rest in the year ahead.",
        "It has been a privilege building alongside you. Here is to clear focus and exciting milestones in 2027."
      ]
    },
    {
      id: "short",
      label: "Short",
      wishes: [
        "Light, warmth, and brave new beginnings in 2027.",
        "Wishing you twelve calm chapters and a thousand small joys.",
        "Cheers to fresh pages, open doors, and bright mornings."
      ]
    }
  ];

  const EXPERIENCES = [
    { title: "Coffee & Pastry Date", detail: "Your favorite café, pastries and long catch-up included" },
    { title: "Home-Cooked Dinner", detail: "Three courses from scratch — you pick the menu" },
    { title: "Movie Night Pick", detail: "Popcorn, snacks, and full control of the remote" },
    { title: "Weekend Getaway", detail: "A scenic overnight escape — itinerary on me" },
    { title: "Bookstore Spree", detail: "One afternoon to pick out your next great reads" },
    { title: "Day Off Chores", detail: "Zero errands for a full Saturday, no questions asked" }
  ];

  function getTemplate(id) {
    return TEMPLATES.find(t => t.id === id) || TEMPLATES[0];
  }

  function getFont(id) {
    return FONTS.find(f => f.id === id) || FONTS[0];
  }

  function getSeal(id) {
    return SEAL_COLORS.find(s => s.id === id) || SEAL_COLORS[0];
  }

  function generateCode() {
    const words = ["GOLD", "STAR", "GLOW", "DAWN", "WISH", "HOPE", "JOY"];
    const w = words[Math.floor(Math.random() * words.length)];
    const n = String(1000 + Math.floor(Math.random() * 9000));
    return `NY27-${w}-${n}`;
  }

  return {
    RATIOS,
    TEMPLATES,
    FONTS,
    INK_SWATCHES,
    SEAL_COLORS,
    WISH_CATEGORIES,
    EXPERIENCES,
    getTemplate,
    getFont,
    getSeal,
    generateCode
  };
})();
