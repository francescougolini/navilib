/**
 * Copyright (c) 2009-2026, Francesco Ugolini
 * Licensed under the MIT License
 * See LICENSE file for details
 */

/**
 * @fileoverview Bearing class for the NaviLib navigation library.
 * Represents a nautical bearing value in multiple coordinate systems
 * (circular, semicircular, quadrantal).
 * 
 * This class provides conversion between different bearing conventions
 * commonly used in maritime navigation and ECDIS systems.
 * 
 * @author Francesco Ugolini
 * @version 0.1.0
 */

import {
  BEARING_TYPE,
  COORDINATE_BOUNDS,
  CARDINAL,
  PRECISION
} from './Constants.js';

import {
  BearingError,
  ConversionError,
  ConfigurationError
} from './Errors.js';

import {
  validateBearing,
  validateCardinal
} from './Validators.js';

import {
  getCoterminalAngle,
  circularToSemiCircular,
  circularToQuadrantal,
  normaliseAngle,
  roundTo
} from './Converters.js';

/**
 * Represents a nautical bearing value.
 * 
 * Bearings are directions measured clockwise from North (0°).
 * The same bearing can be represented in multiple formats:
 * 
 * - Circular: 0° to 360° (e.g., 045° for northeast)
 * - Semicircular: 0° to 180° with N/S prefix (e.g., N045°E)
 * - Quadrantal: 0° to 90° with N/S and E/W (e.g., N45°E)
 * 
 * @class Bearing
 * @param {number} value - Bearing value in decimal degrees
 * @param {string} [format='circular'] - Format of input: 'circular', 'semicircular', or 'quadrantal'
 * 
 * @throws {BearingError} If bearing is outside valid range [0°, 360°]
 * @throws {Error} If format is not recognised
 * 
 * @example
 * const brg = new Bearing(45, 'circular'); // Northeast bearing
 * console.log(brg.getCircular()); // 45
 * console.log(brg.getQuadrantal()); // { angle: 45, cardinals: 'NE' }
 */
export class Bearing {
  #value;

  constructor(value, format = BEARING_TYPE.CIRCULAR) {
    // Validate and normalize the input
    const numValue = Number(value);

    if (Number.isNaN(numValue)) {
      throw new BearingError(value, { format, reason: 'value_is_nan' });
    }

    if (!Number.isFinite(numValue)) {
      throw new BearingError(value, { format, reason: 'value_not_finite' });
    }

    // Convert from specified format to circular bearing
    let circularValue;

    switch (format) {
      case BEARING_TYPE.CIRCULAR:
        circularValue = numValue;
        break;

      case BEARING_TYPE.SEMICIRCULAR:
        // Semicircular bearings cannot be directly converted without context
        throw new BearingError(
          value,
          'BEARING_FORMAT_ERROR',
          {
            format,
            reason: 'semicircular_requires_context',
            suggestion: 'Use Bearing.fromSemiCircular() with cardinal prefix'
          }
        );

      case BEARING_TYPE.QUADRANTAL:
        // Quadrantal bearings cannot be directly converted without context
        throw new BearingError(
          value,
          'BEARING_FORMAT_ERROR',
          {
            format,
            reason: 'quadrantal_requires_context',
            suggestion: 'Use Bearing.fromQuadrantal() with cardinal directions'
          }
        );

      default:
        throw new BearingError(format, {
          format,
          reason: 'unknown_format',
          suggestion: 'Use one of: BEARING_TYPE.CIRCULAR, BEARING_TYPE.SEMICIRCULAR, or BEARING_TYPE.QUADRANTAL'
        });
    }

    // Validate and normalize
    validateBearing(circularValue);
    this.#value = normaliseAngle(circularValue);
  }

  /**
   * Gets the bearing in circular format (0° to 360°).
   * 
   * @returns {number} Bearing in degrees, clockwise from North
   */
  getCircular() {
    return this.#value;
  }

  /**
   * Gets the bearing in circular format, rounded to specified precision.
   * 
   * @param {number} [decimalPlaces=PRECISION.DEFAULT_DECIMAL_PLACES] - Precision
   * @returns {number} Rounded bearing in degrees
   */
  getCircularRounded(decimalPlaces = PRECISION.DEFAULT_DECIMAL_PLACES) {
    return roundTo(this.#value, decimalPlaces);
  }

  /**
   * Gets the bearing in semicircular format (0° to 180°).
   * Returns the angular component only; cardinal direction must be determined
   * from broader navigational context.
   * 
   * @returns {number} Semicircular bearing component in degrees
   */
  getSemiCircular() {
    return circularToSemiCircular(this.#value);
  }

  /**
   * Gets the bearing in quadrantal format (0° to 90°).
   * Returns the angular component only; cardinal directions must be determined
   * from broader navigational context.
   * 
   * @returns {number} Quadrantal bearing component in degrees
   */
  getQuadrantal() {
    return circularToQuadrantal(this.#value);
  }

  /**
   * Gets the bearing with cardinal direction notation.
   * For example, 45° is northeast (NE).
   * 
   * @returns {string} Cardinal direction: N, NE, E, SE, S, SW, W, NW
   */
  getCardinalDirection() {
    const angle = normaliseAngle(this.#value);

    if (angle >= 348.75 || angle < 11.25) return 'N';    // North
    if (angle >= 11.25 && angle < 33.75) return 'NNE';   // North-northeast
    if (angle >= 33.75 && angle < 56.25) return 'NE';    // Northeast
    if (angle >= 56.25 && angle < 78.75) return 'ENE';   // East-northeast
    if (angle >= 78.75 && angle < 101.25) return 'E';    // East
    if (angle >= 101.25 && angle < 123.75) return 'ESE'; // East-southeast
    if (angle >= 123.75 && angle < 146.25) return 'SE';  // Southeast
    if (angle >= 146.25 && angle < 168.75) return 'SSE'; // South-southeast
    if (angle >= 168.75 && angle < 191.25) return 'S';   // South
    if (angle >= 191.25 && angle < 213.75) return 'SSW'; // South-southwest
    if (angle >= 213.75 && angle < 236.25) return 'SW';  // Southwest
    if (angle >= 236.25 && angle < 258.75) return 'WSW'; // West-southwest
    if (angle >= 258.75 && angle < 281.25) return 'W';   // West
    if (angle >= 281.25 && angle < 303.75) return 'WNW'; // West-northwest
    if (angle >= 303.75 && angle < 326.25) return 'NW';  // Northwest
    if (angle >= 326.25 && angle < 348.75) return 'NNW'; // North-northwest

    return 'N'; // Default fallback
  }

  /**
   * Gets the primary cardinal point (N, S, E, W) closest to this bearing.
   * 
   * @returns {string} Primary cardinal: N, S, E, or W
   */
  getPrimaryCardinal() {
    const dir = this.getCardinalDirection();
    if (dir === 'N' || dir.includes('N')) {
      if (dir.includes('E')) return CARDINAL.EAST;
      if (dir.includes('W')) return CARDINAL.WEST;
      return CARDINAL.NORTH;
    } else if (dir === 'S' || dir.includes('S')) {
      if (dir.includes('E')) return CARDINAL.EAST;
      if (dir.includes('W')) return CARDINAL.WEST;
      return CARDINAL.SOUTH;
    } else if (dir === 'E') {
      return CARDINAL.EAST;
    } else if (dir === 'W') {
      return CARDINAL.WEST;
    }
    return CARDINAL.NORTH;
  }

  /**
   * Adds an offset to the bearing.
   * Useful for calculating new bearings from course adjustments.
   * 
   * @param {number} offset - Bearing offset in degrees (can be negative)
   * @returns {Bearing} New Bearing instance with adjusted value
   * 
   * @example
   * const bearing = new Bearing(45);
   * const adjusted = bearing.offset(10); // 55°
   */
  offset(offset) {
    const numOffset = Number(offset);
    if (Number.isNaN(numOffset) || !Number.isFinite(numOffset)) {
      throw new BearingError(offset, {
        field: 'offset',
        reason: 'invalid_offset',
        suggestion: 'Offset must be a finite number'
      });
    }
    return new Bearing(this.#value + numOffset, BEARING_TYPE.CIRCULAR);
  }

  /**
   * Converts the bearing to its opposite (reciprocal) bearing.
   * Useful for calculating return headings.
   * 
   * @returns {Bearing} Reciprocal bearing (180° offset)
   * 
   * @example
   * const bearing = new Bearing(45);
   * const back = bearing.reciprocal(); // 225° (southwest)
   */
  reciprocal() {
    const reciprocal = normaliseAngle(this.#value + 180);
    return new Bearing(reciprocal, BEARING_TYPE.CIRCULAR);
  }

  /**
   * Creates a new Bearing from a semicircular bearing string.
   * Semicircular format: angle with cardinal prefix (N/S) and suffix (E/W)
   * 
   * Examples:
   * - "N045°E" (northeast 45°)
   * - "S030°W" (southwest 30°)
   * 
   * @static
   * @param {string} semiCircularStr - Semicircular bearing string
   * @returns {Bearing} New Bearing instance
   * 
   * @throws {Error} If format is invalid
   */
  static fromSemiCircular(semiCircularStr) {
    if (typeof semiCircularStr !== 'string') {
      throw new Error('Semicircular bearing must be a string');
    }

    const str = semiCircularStr.trim().toUpperCase();
    const regex = /^([NS])\s*(\d+(?:\.\d+)?)\s*°?\s*([EW])$/;
    const match = str.match(regex);

    if (!match) {
      throw new ConversionError(
        'text',
        'semicircular',
        str,
        { expectedFormat: '[N|S]BBB°[E|W]' }
      );
    }

    const [, meridional, angle, zonal] = match;
    const numAngle = Number(angle);

    if (numAngle < 0 || numAngle > 180) {
      throw new BearingError(numAngle, 'BEARING_RANGE_ERROR', {
        format: 'semicircular',
        expectedRange: '[0°, 180°]'
      });
    }

    // Convert to circular bearing
    let circularBearing;

    if (meridional === CARDINAL.NORTH && zonal === CARDINAL.EAST) {
      circularBearing = numAngle;
    } else if (meridional === CARDINAL.SOUTH && zonal === CARDINAL.EAST) {
      circularBearing = 180 - numAngle;
    } else if (meridional === CARDINAL.SOUTH && zonal === CARDINAL.WEST) {
      circularBearing = 180 + numAngle;
    } else if (meridional === CARDINAL.NORTH && zonal === CARDINAL.WEST) {
      circularBearing = 360 - numAngle;
    }

    return new Bearing(circularBearing, BEARING_TYPE.CIRCULAR);
  }

  /**
   * Creates a new Bearing from a quadrantal bearing string.
   * Quadrantal format: cardinal prefix (N/S), angle 0–90°, cardinal suffix (E/W)
   * 
   * Examples:
   * - "N45°E" (north 45 east)
   * - "S30°W" (south 30 west)
   * 
   * @static
   * @param {string} quadrantalStr - Quadrantal bearing string
   * @returns {Bearing} New Bearing instance
   * 
   * @throws {Error} If format is invalid
   */
  static fromQuadrantal(quadrantalStr) {
    if (typeof quadrantalStr !== 'string') {
      throw new Error('Quadrantal bearing must be a string');
    }

    const str = quadrantalStr.trim().toUpperCase();
    const regex = /^([NS])\s*(\d+(?:\.\d+)?)\s*°?\s*([EW])$/;
    const match = str.match(regex);

    if (!match) {
      throw new ConversionError(
        'text',
        'quadrantal',
        str,
        { expectedFormat: '[N|S]BBB°[E|W]' }
      );
    }

    const [, meridional, angle, zonal] = match;
    const numAngle = Number(angle);

    if (numAngle < 0 || numAngle > 90) {
      throw new BearingError(numAngle, 'BEARING_RANGE_ERROR', {
        format: 'quadrantal',
        expectedRange: '[0°, 90°]'
      });
    }

    // Convert to circular bearing
    let circularBearing;

    if (meridional === CARDINAL.NORTH && zonal === CARDINAL.EAST) {
      circularBearing = numAngle;
    } else if (meridional === CARDINAL.SOUTH && zonal === CARDINAL.EAST) {
      circularBearing = 180 - numAngle;
    } else if (meridional === CARDINAL.SOUTH && zonal === CARDINAL.WEST) {
      circularBearing = 180 + numAngle;
    } else if (meridional === CARDINAL.NORTH && zonal === CARDINAL.WEST) {
      circularBearing = 360 - numAngle;
    }

    return new Bearing(circularBearing, BEARING_TYPE.CIRCULAR);
  }

  /**
   * Creates a new Bearing from a text string in various formats.
   * Automatically detects and parses the format.
   * 
   * Supported formats:
   * - Numeric: "45", "45.5"
   * - Quadrantal: "N45°E", "N 45 E"
   * - Semicircular: "N90°E", "S45°W"
   * - With units: "45°", "045°"
   * 
   * @static
   * @param {string} input - Bearing string in various formats
   * @returns {Bearing} New Bearing instance
   * 
   * @throws {Error} If format cannot be determined
   */
  static fromString(input) {
    if (typeof input !== 'string') {
      throw new Error('Input must be a string');
    }

    const str = input.trim().toUpperCase();

    // Try pure numeric first
    if (/^\d+(?:\.\d+)?°?$/.test(str)) {
      const value = parseFloat(str);
      return new Bearing(value, BEARING_TYPE.CIRCULAR);
    }

    // Try quadrantal/semicircular formats
    try {
      return Bearing.fromQuadrantal(str);
    } catch (e) {
      // Continue to next format
    }

    try {
      return Bearing.fromSemiCircular(str);
    } catch (e) {
      // Continue to error handling
    }

    throw new ConversionError('text', 'bearing', str, {
      supportedFormats: ['numeric', 'quadrantal', 'semicircular']
    });
  }

  /**
   * Compares this bearing with another for equality.
   * 
   * @param {Bearing} other - Bearing to compare with
   * @param {number} [tolerance=0.0001] - Angular tolerance in degrees
   * @returns {boolean} True if bearings are approximately equal
   */
  equals(other, tolerance = 0.0001) {
    if (!(other instanceof Bearing)) {
      throw new ConfigurationError('equals', 'Bearing instance', typeof other, {
        method: 'equals',
        suggestion: 'Pass another Bearing instance to compare'
      });
    }
    return Math.abs(this.#value - other.#value) < tolerance;
  }

  /**
   * Returns a formatted string representation of the bearing.
   * 
   * @returns {string} Bearing value with degree symbol
   */
  toString() {
    return `${this.getCircularRounded()}°`;
  }

  /**
   * Returns detailed information about the bearing for logging/debugging.
   * 
   * @returns {Object} Bearing information object
   */
  toObject() {
    return {
      circular: this.getCircularRounded(),
      semicircular: this.getSemiCircular(),
      quadrantal: this.getQuadrantal(),
      cardinal: this.getCardinalDirection(),
      primaryCardinal: this.getPrimaryCardinal()
    };
  }
}

export default Bearing;
