import catering from "../assets/images/catering.jpg";
import dining from "../assets/images/dining.jpg";
import wedding from "../assets/images/wedding.jpg";
import concert from "../assets/images/concert.jpg";
import stage from "../assets/images/stage.jpg";

export const heroImages = [catering, wedding, stage, concert, dining];
export const images = { catering, dining, wedding, concert, stage };

const covers = [wedding, dining, stage, catering, concert];

/** A stable cover picture for a venue card. */
export const venueCover = (venueId) => covers[Math.abs(Number(venueId) || 0) % covers.length];
