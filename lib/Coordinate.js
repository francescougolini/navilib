/**
 * Copyright (c) 2009-2026, Francesco Ugolini
 * Licensed under the MIT License
 * See LICENSE file for details
 */

/**
 * @fileoverview Coordinate classes for latitude and longitude.
 * Represents geographical positions with support for multiple formats
 * and comprehensive validation suitable for mission-critical applications.
 * 
 * @author Francesco Ugolini
 * @version 0.1.0
 */

import {
  CARDINAL,
  ANGULAR,
  PRECISION,
  SYMBOLS
} from './Constants.js';

import {
  LatitudeError,
  LongitudeError,
  ParseError,
  CoordinateError
} from './Errors.js';

import {
  validateLatitude,
  validateLongitude,
  validateDegrees,
  validateMinutes,
  validateSeconds,
  validateCardinal,
  validateNumber
} from './Validators.js';

import {
  dmsToDecimal,
  decimalToDms,
  decimalToDegMin,
  roundTo,
  wrapLongitude
} from './Converters.js';

/**
 * Base class for geographical coordinates.
 * Provides common functionality for latitude and longitude.
 * 
 * @abstract
 * @class Coordinate
 */
class Coordinate {
  #value;
  #maxAbsoluteValue;
  #name;

  constructor(value, maxAbsoluteValue, coordinateName) {
    const numValue = Number(value);

    if (Number.isNaN(numValue) || !Number.isFinite(numValue)) {
      throw new CoordinateError(value, {
        field: coordinateName,
        reason: 'not_a_finite_number',
        suggestion: `${coordinateName} must be a finite number`
      });
    }

    this.#value = numValue;
    this.#maxAbsoluteValue = maxAbsoluteValue;
    this.#name = coordinateName;
  }

  /**
   * Gets the coordinate value in decimal degrees.
   * 
   * @returns {number} Value in decimal degrees
   */
  getDecimal() {
    return this.#value;
  }

  /**
   * Gets the coordinate value rounded to specified precision.
   * 
   * @param {number} [decimalPlaces=PRECISION.DEFAULT_DECIMAL_PLACES] - Precision
   * @returns {number} Rounded value in decimal degrees
   */
  getDecimalRounded(decimalPlaces = PRECISION.DEFAULT_DECIMAL_PLACES) {
    return roundTo(this.#value, decimalPlaces);
  }

  /**
   * Gets the absolute value of the coordinate.
   * 
   * @returns {number} Absolute value in decimal degrees
   */
  getAbsolute() {
    return Math.abs(this.#value);
  }

  /**
   * Gets the sign of the coordinate.
   * 
   * @returns {number} 1 for positive, -1 for negative, 0 for zero
   */
  getSign() {
    if (this.#value > 0) return 1;
    if (this.#value < 0) return -1;
    return 0;
  }

  /**
   * Gets the coordinate in degrees, minutes, seconds format.
   * 
   * @returns {Object} Object with degrees, minutes, seconds, sign properties
   */
  getDMS() {
    return decimalToDms(this.#value);
  }

  /**
   * Gets the coordinate in degrees and decimal minutes format.
   * Commonly used in maritime navigation.
   * 
   * @returns {Object} Object with degrees, minutes, sign properties
   */
  getDegMin() {
    return decimalToDegMin(this.#value);
  }

  /**
   * Formats the coordinate as a string in DMS notation.
   * 
   * @returns {string} Formatted coordinate string
   */
  formatDMS() {
    const { degrees, minutes, seconds, sign } = this.getDMS();
    const cardinal = this._getCardinal(sign);
    
    return `${degrees}${SYMBOLS.DEGREE} ${minutes}${SYMBOLS.MINUTE} ${seconds.toFixed(2)}${SYMBOLS.SECOND} ${cardinal}`;
  }

  /**
   * Formats the coordinate as a string in degrees and minutes notation.
   * 
   * @returns {string} Formatted coordinate string
   */
  formatDegMin() {
    const { degrees, minutes, sign } = this.getDegMin();
    const cardinal = this._getCardinal(sign);
    
    return `${degrees}${SYMBOLS.DEGREE} ${minutes.toFixed(4)}${SYMBOLS.MINUTE} ${cardinal}`;
  }

  /**
   * Formats the coordinate as a string in decimal notation.
   * 
   * @returns {string} Formatted coordinate string with cardinal
   */
  formatDecimal() {
    const cardinal = this._getCardinal(this.getSign());
    return `${this.getDecimalRounded(6)} ${cardinal}`;
  }

  /**
   * Gets the cardinal direction for this coordinate.
   * Must be implemented by subclasses.
   * 
   * @protected
   * @abstract
   * @param {number} sign - Sign indicator
   * @returns {string} Cardinal direction
   */
  _getCardinal(sign) {
    throw new Error('_getCardinal must be implemented by subclass');
  }

  /**
   * Converts this coordinate to a string representation.
   * 
   * @returns {string} String representation
   */
  toString() {
    return this.formatDecimal();
  }

  /**
   * Returns detailed information about the coordinate.
   * 
   * @returns {Object} Coordinate information
   */
  toObject() {
    const dms = this.getDMS();
    const degmin = this.getDegMin();

    return {
      name: this.#name,
      decimal: this.getDecimalRounded(),
      absolute: this.getAbsolute(),
      sign: this.getSign(),
      degrees: dms.degrees,
      minutes: dms.minutes,
      seconds: dms.seconds,
      degreeMinutes: degmin.minutes,
      cardinal: this._getCardinal(this.getSign()),
      formatted: {
        decimal: this.formatDecimal(),
        degMin: this.formatDegMin(),
        dms: this.formatDMS()
      }
    };
  }
}

/**
 * Represents a geographical latitude.
 * Latitude ranges from -90° (South Pole) to +90° (North Pole).
 * 
 * @class Latitude
 * @extends {Coordinate}
 * @param {number} value - Latitude value in decimal degrees
 * 
 * @throws {LatitudeError} If value is outside [-90°, +90°]
 * 
 * @example
 * const lat = new Latitude(48.8566); // Paris latitude
 * console.log(lat.formatDegMin()); // "48° 51.3960′ N"
 */
export class Latitude extends Coordinate {
  constructor(value) {
    validateLatitude(value);
    super(value, 90, 'Latitude');
  }

  /**
   * Gets the cardinal direction (N for North, S for South).
   * 
   * @returns {string} 'N' or 'S'
   */
  getCardinal() {
    return this.getSign() >= 0 ? CARDINAL.NORTH : CARDINAL.SOUTH;
  }

  /**
   * Implemented abstract method from parent class.
   * 
   * @protected
   * @override
   * @param {number} sign - Sign indicator
   * @returns {string} Cardinal direction
   */
  _getCardinal(sign) {
    return sign >= 0 ? CARDINAL.NORTH : CARDINAL.SOUTH;
  }

  /**
   * Creates a Latitude from a string in various formats.
   * 
   * Supported formats:
   * - Decimal degrees: "48.8566", "48.8566 N"
   * - Degrees/Minutes: "48 51.396 N"
   * - DMS: "48 51 23.76 N"
   * 
   * @static
   * @param {string} input - Latitude string
   * @returns {Latitude} New Latitude instance
   * 
   * @throws {ParseError} If format cannot be parsed
   */
  static fromString(input) {
    if (typeof input !== 'string') {
      throw new Error('Input must be a string');
    }

    const str = input.trim().toUpperCase();
    
    // Handle cardinal directions at the end
    let cardinal = CARDINAL.NORTH; // Default
    let coordStr = str;

    if (str.endsWith(CARDINAL.NORTH) || str.endsWith(CARDINAL.SOUTH)) {
      cardinal = str.charAt(str.length - 1);
      coordStr = str.slice(0, -1).trim();
    }

    // Try to parse components
    const parts = coordStr.split(/\s+/).filter(p => p);

    if (parts.length === 0) {
      throw new ParseError(str, 'latitude string with at least one component');
    }

    let decimal;
    const sign = cardinal === CARDINAL.NORTH ? 1 : -1;

    if (parts.length === 1) {
      // Single value: decimal degrees
      decimal = validateNumber(parts[0]);
    } else if (parts.length === 2) {
      // Two values: degrees and minutes
      const degrees = validateDegrees(parts[0], 90);
      const minutes = validateMinutes(parts[1]);
      decimal = dmsToDecimal(degrees, minutes, 0, sign);
    } else if (parts.length === 3) {
      // Three values: degrees, minutes, seconds
      const degrees = validateDegrees(parts[0], 90);
      const minutes = validateMinutes(parts[1]);
      const seconds = validateSeconds(parts[2]);
      decimal = dmsToDecimal(degrees, minutes, seconds, sign);
    } else {
      throw new ParseError(str, 'latitude with 1-3 components');
    }

    return new Latitude(decimal);
  }

  /**
   * Creates a Latitude from DMS components.
   * 
   * @static
   * @param {number} degrees - Degrees (0–90)
   * @param {number} [minutes=0] - Arc minutes (0–60)
   * @param {number} [seconds=0] - Arc seconds (0–60)
   * @param {string} [cardinal='N'] - Cardinal: 'N' or 'S'
   * @returns {Latitude} New Latitude instance
   * 
   * @throws {Error} If components are invalid
   */
  static fromDMS(degrees, minutes = 0, seconds = 0, cardinal = CARDINAL.NORTH) {
    const deg = validateDegrees(degrees, 90);
    const min = validateMinutes(minutes);
    const sec = validateSeconds(seconds);
    const card = validateCardinal(cardinal, 'meridional');

    const sign = card === CARDINAL.NORTH ? 1 : -1;
    const decimal = dmsToDecimal(deg, min, sec, sign);

    return new Latitude(decimal);
  }
}

/**
 * Represents a geographical longitude.
 * Longitude ranges from -180° (West) to +180° (East).
 * 
 * The same location can be represented at -179° and +181° (wraps around).
 * Use wrapLongitude() to normalize values to [-180°, +180°].
 * 
 * @class Longitude
 * @extends {Coordinate}
 * @param {number} value - Longitude value in decimal degrees
 * 
 * @throws {LongitudeError} If value is outside [-180°, +180°]
 * 
 * @example
 * const lon = new Longitude(2.3522); // Paris longitude
 * console.log(lon.formatDegMin()); // "2° 21.1320′ E"
 */
export class Longitude extends Coordinate {
  constructor(value) {
    validateLongitude(value);
    super(value, 180, 'Longitude');
  }

  /**
   * Gets the cardinal direction (E for East, W for West).
   * 
   * @returns {string} 'E' or 'W'
   */
  getCardinal() {
    return this.getSign() >= 0 ? CARDINAL.EAST : CARDINAL.WEST;
  }

  /**
   * Implemented abstract method from parent class.
   * 
   * @protected
   * @override
   * @param {number} sign - Sign indicator
   * @returns {string} Cardinal direction
   */
  _getCardinal(sign) {
    return sign >= 0 ? CARDINAL.EAST : CARDINAL.WEST;
  }

  /**
   * Creates a Longitude from a string in various formats.
   * 
   * Supported formats:
   * - Decimal degrees: "2.3522", "2.3522 E"
   * - Degrees/Minutes: "2 21.132 E"
   * - DMS: "2 21 7.92 E"
   * 
   * @static
   * @param {string} input - Longitude string
   * @returns {Longitude} New Longitude instance
   * 
   * @throws {ParseError} If format cannot be parsed
   */
  static fromString(input) {
    if (typeof input !== 'string') {
      throw new Error('Input must be a string');
    }

    const str = input.trim().toUpperCase();

    // Handle cardinal directions at the end
    let cardinal = CARDINAL.EAST; // Default
    let coordStr = str;

    if (str.endsWith(CARDINAL.EAST) || str.endsWith(CARDINAL.WEST)) {
      cardinal = str.charAt(str.length - 1);
      coordStr = str.slice(0, -1).trim();
    }

    // Try to parse components
    const parts = coordStr.split(/\s+/).filter(p => p);

    if (parts.length === 0) {
      throw new ParseError(str, 'longitude string with at least one component');
    }

    let decimal;
    const sign = cardinal === CARDINAL.EAST ? 1 : -1;

    if (parts.length === 1) {
      // Single value: decimal degrees
      decimal = validateNumber(parts[0]);
    } else if (parts.length === 2) {
      // Two values: degrees and minutes
      const degrees = validateDegrees(parts[0], 180);
      const minutes = validateMinutes(parts[1]);
      decimal = dmsToDecimal(degrees, minutes, 0, sign);
    } else if (parts.length === 3) {
      // Three values: degrees, minutes, seconds
      const degrees = validateDegrees(parts[0], 180);
      const minutes = validateMinutes(parts[1]);
      const seconds = validateSeconds(parts[2]);
      decimal = dmsToDecimal(degrees, minutes, seconds, sign);
    } else {
      throw new ParseError(str, 'longitude with 1-3 components');
    }

    return new Longitude(decimal);
  }

  /**
   * Creates a Longitude from DMS components.
   * 
   * @static
   * @param {number} degrees - Degrees (0–180)
   * @param {number} [minutes=0] - Arc minutes (0–60)
   * @param {number} [seconds=0] - Arc seconds (0–60)
   * @param {string} [cardinal='E'] - Cardinal: 'E' or 'W'
   * @returns {Longitude} New Longitude instance
   * 
   * @throws {Error} If components are invalid
   */
  static fromDMS(degrees, minutes = 0, seconds = 0, cardinal = CARDINAL.EAST) {
    const deg = validateDegrees(degrees, 180);
    const min = validateMinutes(minutes);
    const sec = validateSeconds(seconds);
    const card = validateCardinal(cardinal, 'zonal');

    const sign = card === CARDINAL.EAST ? 1 : -1;
    const decimal = dmsToDecimal(deg, min, sec, sign);

    return new Longitude(decimal);
  }

  /**
   * Wraps this longitude to the standard range [-180°, +180°].
   * 
   * @returns {Longitude} New Longitude instance with wrapped value
   */
  wrap() {
    return new Longitude(wrapLongitude(this.getDecimal()));
  }
}

export default { Latitude, Longitude };
