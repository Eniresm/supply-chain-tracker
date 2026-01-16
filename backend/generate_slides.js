const PptxGenJS = require("pptxgenjs");

let pres = new PptxGenJS();

// Setup Layout
pres.layout = "LAYOUT_16x9";

// Define Theme Colors
const COLORS = {
    BACKGROUND: "1a1a2e", // Dark Blue
    TEXT_MAIN: "FFFFFF",
    TEXT_ACCENT: "60a5fa", // Blue-400
    ACCENT_2: "a78bfa" // Purple-400
};

// Helper to add a slide with common styling
function createSlide(title) {
    let slide = pres.addSlide();
    slide.background = { color: COLORS.BACKGROUND };
    slide.addText(title, {
        x: 0.5, y: 0.5, w: "90%", h: 1,
        fontSize: 32,
        fontFace: "Arial",
        color: COLORS.TEXT_ACCENT,
        bold: true,
        border: { pt: 0, color: COLORS.BACKGROUND, type: "none" },
        // underline: { style: "sng" }
    });
    // Add a subtle bottom accent bar
    slide.addShape(pres.ShapeType.rect, { x: 0, y: 7.2, w: "100%", h: 0.3, fill: `gradient:LINEAR-${COLORS.TEXT_ACCENT}-${COLORS.ACCENT_2}` });
    return slide;
}

// ---------------------------------------------------------
// SLIDE 1: Title Slide
// ---------------------------------------------------------
let slide1 = pres.addSlide();
slide1.background = { color: COLORS.BACKGROUND };
slide1.addText("ChainTrack", {
    x: 0, y: 2.5, w: "100%",
    fontSize: 64,
    fontFace: "Arial",
    color: COLORS.TEXT_ACCENT,
    bold: true,
    align: "center"
});
slide1.addText("Blockchain-Based Supply Chain Tracking System", {
    x: 0, y: 3.5, w: "100%",
    fontSize: 24,
    color: COLORS.TEXT_MAIN,
    align: "center"
});
slide1.addText("Live Demo Presentation", {
    x: 0, y: 5.5, w: "100%",
    fontSize: 18,
    color: "888888",
    align: "center"
});

// ---------------------------------------------------------
// SLIDE 2: Problem Statement
// ---------------------------------------------------------
let slide2 = createSlide("The Challenge: Supply Chain Opacity");
slide2.addText(
    [
        { text: "• Lack of Transparency: Consumers don't know the true origin of products.\n", options: { breakLine: true } },
        { text: "• Fraud & Counterfeiting: Difficulty in verifying authenticity.\n", options: { breakLine: true } },
        { text: "• Data Silos: Disconnected systems between manufacturers, distributors, and retailers.", options: { breakLine: true } }
    ],
    { x: 0.5, y: 1.8, w: "90%", h: 4, fontSize: 18, color: COLORS.TEXT_MAIN, bullet: true }
);

// ---------------------------------------------------------
// SLIDE 3: The Solution: ChainTrack
// ---------------------------------------------------------
let slide3 = createSlide("The Solution: ChainTrack");
slide3.addText("A Decentralized Application (DApp) providing a single source of truth.",
    { x: 0.5, y: 1.5, w: 9, fontSize: 18, color: COLORS.TEXT_MAIN });

slide3.addText(
    [
        { text: "Immutable History", options: { bold: true, color: COLORS.ACCENT_2 } },
        { text: ": Record every step on the Ethereum Blockchain.\n" },
        { text: "Traceability", options: { bold: true, color: COLORS.ACCENT_2 } },
        { text: ": Track products from creation to final delivery.\n" },
        { text: "Ownership Control", options: { bold: true, color: COLORS.ACCENT_2 } },
        { text: ": Secure transfer of custody using cryptographic signatures." }
    ],
    { x: 0.5, y: 2.5, w: "90%", h: 4, fontSize: 18, color: COLORS.TEXT_MAIN, lineSpacing: 32 }
);

// ---------------------------------------------------------
// SLIDE 4: Live Demo - Key Features
// ---------------------------------------------------------
let slide4 = createSlide("Live Demo: Key Features");
slide4.addText("What we just demonstrated:", { x: 0.5, y: 1.5, w: 9, fontSize: 14, color: "AAAAAA" });

// We can add placeholders for screenshots if we had them or just text
slide4.addText(
    [
        { text: "1. Tokenization: ", options: { bold: true, color: COLORS.TEXT_ACCENT } },
        { text: "Creating a digital twin of a physical product.\n" },
        { text: "2. Tracking: ", options: { bold: true, color: COLORS.TEXT_ACCENT } },
        { text: "Viewing the complete immutable history.\n" },
        { text: "3. Smart Transfer: ", options: { bold: true, color: COLORS.TEXT_ACCENT } },
        { text: "Handing over ownership from Manufacturer → Distributor." }
    ],
    { x: 0.5, y: 2.0, w: "90%", fontSize: 18, color: COLORS.TEXT_MAIN, lineSpacing: 35 }
);

// ---------------------------------------------------------
// SLIDE 5: Technical Architecture
// ---------------------------------------------------------
let slide5 = createSlide("Technical Architecture");

// Backend
slide5.addText("Backend (Smart Contracts)", { x: 0.5, y: 1.8, w: 4, fontSize: 20, color: COLORS.TEXT_ACCENT, bold: true });
slide5.addText("• Solidity v0.8.20\n• Hardhat Network (Localhost)\n• Unalterable Ledger",
    { x: 0.5, y: 2.3, w: 4, fontSize: 14, color: COLORS.TEXT_MAIN });

// Frontend
slide5.addText("Frontend (User Interface)", { x: 5.5, y: 1.8, w: 4, fontSize: 20, color: COLORS.ACCENT_2, bold: true });
slide5.addText("• React + Vite\n• TailwindCSS (Glassmorphism)\n• Ethers.js for Web3 Connection",
    { x: 5.5, y: 2.3, w: 4, fontSize: 14, color: COLORS.TEXT_MAIN });

// ---------------------------------------------------------
// SLIDE 6: Conclusion
// ---------------------------------------------------------
let slide6 = pres.addSlide();
slide6.background = { color: COLORS.BACKGROUND };
slide6.addText("Thank You", {
    x: 0, y: 2.5, w: "100%",
    fontSize: 54,
    fontFace: "Arial",
    color: COLORS.TEXT_ACCENT,
    bold: true,
    align: "center"
});
slide6.addText("Ready for Questions", {
    x: 0, y: 4.0, w: "100%",
    fontSize: 24,
    color: COLORS.TEXT_MAIN,
    align: "center"
});

// Save the Presentation
pres.writeFile({ fileName: "ChainTrack_Presentation.pptx" });
