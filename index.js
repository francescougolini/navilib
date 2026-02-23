/**
 * Copyright (c) 2009-2026, Francesco Ugolini
 * Licensed under the MIT License
 * See LICENSE file for details
 */

/**
 * @fileoverview Main entry point for the NaviLib navigation library.
 * A nautical navigation library for educational and research purposes.
 * 
 * This library provides bearing, coordinate, and trajectory calculations based
 * on the WGS84 ellipsoid, suitable for maritime research applications.
 * 
 * DISCLAIMER: This software is provided "as-is" without warranty of any kind.
 * It is NOT suitable for mission-critical applications including instrument
 * navigation, safety-critical systems, or any application where failure could
 * result in loss of life or serious harm. Users must independently verify all
 * results before reliance and comply with all applicable regulations.
 * 
 * See LICENSE file for complete legal terms and liability limitations.
 * 
 * @module NaviLib
 * @author Francesco Ugolini
 * @version 0.1.0
 * @license MIT
 * 
 * @example
 * import { Bearing, Track, Position, Latitude, Longitude } from '@navilib/navigation';
 * 
 * // Create coordinates
 * const start = new Latitude(48.8566);
 * const end = new Longitude(2.3522);
 * 
 * // Calculate track
 * const track = new Track();
 * track.setFromPositions(48.8566, 2.3522, 51.5074, -0.1278);
 * console.log(`Bearing: ${track.getBearingRounded()}°`);
 * console.log(`Distance: ${track.getDistanceRounded()} nm`);
 * 
 * // Calculate final position
 * const position = new Position();
 * position.setFromTrack(48.8566, 2.3522, 30, 100);
 * console.log(position.getLatitude().formatDegMin());
 */

// Core classes and functions
export { Bearing } from './lib/Bearing.js';
export { Latitude, Longitude } from './lib/Coordinate.js';
export { Track, Position } from './lib/Navigation.js';

// Import for default export
import { Bearing } from './lib/Bearing.js';
import { Latitude, Longitude } from './lib/Coordinate.js';
import { Track, Position } from './lib/Navigation.js';
import { PRECISION } from './lib/Constants.js';

// Constants
export {
  WGS84,
  ANGULAR,
  COORDINATE_BOUNDS,
  CARDINAL,
  DISTANCE,
  BEARING_TYPE,
  COORDINATE_FORMAT,
  PRECISION,
  SYMBOLS
} from './lib/Constants.js';

// Error classes
export {
  NaviLibError,
  CoordinateError,
  LatitudeError,
  LongitudeError,
  BearingError,
  ConversionError,
  ParseError,
  CalculationError,
  ConfigurationError,
  DistanceError
} from './lib/Errors.js';

// Validation functions
export {
  validateLatitude,
  validateLongitude,
  validateBearing,
  validateDistance,
  validateNumerical,
  validateCardinal,
  hasExponentialNotation,
  validateCoordinatePrecision,
  validateDegrees,
  validateMinutes,
  validateSeconds,
  validateNumber,
  approximatelyEqual,
  checkSingularities
} from './lib/Validators.js';

// Converter functions
export {
  toRadians,
  toDegrees,
  getCoterminalAngle,
  circularToSemiCircular,
  circularToQuadrantal,
  dmsToDecimal,
  decimalToDms,
  decimalToDegMin,
  roundTo,
  normaliseAngle,
  angleDifference,
  meanAngle,
  interpolateBearing,
  wrapLongitude,
  crossesDateline,
  sign,
  clamp,
  isApproximatelyZero,
  safeDivide
} from './lib/Converters.js';

/**
 * Library version string.
 * 
 * @type {string}
 * @constant
 */
export const VERSION = '0.1.0';

/**
 * Gets comprehensive information about the NaviLib library.
 * 
 * @returns {Object} Library information
 */
export function getLibraryInfo() {
  return {
    name: '@navilib/navigation',
    version: VERSION,
    description: 'Nautical navigation library for educational and research purposes',
    ellipsoid: 'WGS84',
    units: {
      distance: 'nautical miles',
      angle: 'decimal degrees'
    },
    features: [
      'Bearing calculations',
      'Coordinate conversions',
      'Track calculations',
      'Position calculations',
      'Multiple coordinate formats',
      'Comprehensive error handling',
      'Precision-controlled calculations'
    ]
  };
}

/**
 * Initialises a calculation context with default settings.
 * Can be used to configure library-wide settings (future extension).
 * 
 * @returns {Object} Context object
 */
export function createContext() {
  return {
    precision: PRECISION.DEFAULT_DECIMAL_PLACES,
    ellipsoid: 'WGS84',
    units: 'nautical_miles'
  };
}

export default {
  Bearing,
  Latitude,
  Longitude,
  Track,
  Position,
  VERSION,
  getLibraryInfo,
  createContext
};
