/**
 * Thin wrapper around Font Awesome React so the rest of the app never
 * imports directly from @fortawesome – swap the library here if needed.
 */
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export { FontAwesomeIcon as Icon };

// ─── re-export every icon used in the project so import sites stay clean ───

// Solid
export {
  faGraduationCap,
  faLightbulb,
  faScrewdriverWrench,
  faCloud,
  faShieldHalved,
  faChartBar,
  faLaptopCode,
  faCompass,
  faGlobe,
  faEarthAfrica,
  faDraftingCompass,
  faHandshake,
  faEye,
  faEyeSlash,
} from '@fortawesome/free-solid-svg-icons';

// Brands
export { faGoogle } from '@fortawesome/free-brands-svg-icons';
