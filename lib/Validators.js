/**
 * Copyright (c) 2009-2026, Francesco Ugolini
 * Licensed under the MIT License
 * See LICENSE file for details
 */

/**
 * @fileoverview Validation utilities for the NaviLib navigation library.
 * Provides comprehensive input validation for coordinates, bearings, and
 * navigation parameters suitable for mission-critical maritime applications.
 * 
 * @author Francesco Ugolini
 * @version 0.1.0
 */

import {
  COORDINATE_BOUNDS,
  ANGULAR,
  PRECISION
} from './Constants.js';

import {
  LatitudeError,
  LongitudeError,
  BearingError,
  ParseError,
  DistanceError
} from './Errors.js';

/**
 * Validates a latitude value.
 * Latitude must be in the range [-90°, +90°] (pole to pole).
 * 
 * @param {number} latitude - Latitude value to validate in decimal degrees
 * @throws {LatitudeError} If latitude is outside valid range
 * @returns {boolean} True if latitude is valid
 */
export function validateLatitude(latitude) {
  const lat = Number(latitude);

  if (Number.isNaN(lat)) {
    throw new LatitudeError(latitude, { type: 'NaN' });
  }

  if (!Number.isFinite(lat)) {
    throw new LatitudeError(latitude, { type: 'not_finite' });
  }

  if (lat < COORDINATE_BOUNDS.LATITUDE_MIN || lat > COORDINATE_BOUNDS.LATITUDE_MAX) {
    throw new LatitudeError(lat);
  }

  return true;
}

/**
 * Validates a longitude value.
 * Longitude must be in the range [-180°, +180°] (prime meridian ±180°).
 * 
 * @param {number} longitude - Longitude value to validate in decimal degrees
 * @throws {LongitudeError} If longitude is outside valid range
 * @returns {boolean} True if longitude is valid
 */
export function validateLongitude(longitude) {
  const lon = Number(longitude);

  if (Number.isNaN(lon)) {
    throw new LongitudeError(longitude, { type: 'NaN' });
  }

  if (!Number.isFinite(lon)) {
    throw new LongitudeError(longitude, { type: 'not_finite' });
  }

  if (lon < COORDINATE_BOUNDS.LONGITUDE_MIN || lon > COORDINATE_BOUNDS.LONGITUDE_MAX) {
    throw new LongitudeError(lon);
  }

  return true;
}

/**
 * Validates a circular bearing value.
 * Bearing must be in the range [0°, 360°], measured clockwise from North.
 * 
 * @param {number} bearing - Bearing value to validate in decimal degrees
 * @throws {BearingError} If bearing is outside valid range
 * @returns {boolean} True if bearing is valid
 */
export function validateBearing(bearing) {
  const brg = Number(bearing);

  if (Number.isNaN(brg)) {
    throw new BearingError(bearing, { type: 'NaN' });
  }

  if (!Number.isFinite(brg)) {
    throw new BearingError(bearing, { type: 'not_finite' });
  }

  if (brg < COORDINATE_BOUNDS.BEARING_MIN || brg > COORDINATE_BOUNDS.BEARING_MAX) {
    throw new BearingError(brg);
  }

  return true;
}

/**
 * Validates a distance value (in nautical miles).
 * Distance must be positive and finite.
 * 
 * @param {number} distance - Distance value to validate in nautical miles
 * @throws {Error} If distance is negative, NaN, or infinite
 * @returns {boolean} True if distance is valid
 */
export function validateDistance(distance) {
  const dist = Number(distance);

  if (Number.isNaN(dist)) {
    throw new DistanceError(distance, { reason: 'not_a_number' });
  }

  if (!Number.isFinite(dist)) {
    throw new DistanceError(distance, { reason: 'not_finite' });
  }

  if (dist < 0) {
    throw new DistanceError(distance, { reason: 'negative_value' });
  }

  return true;
}

/**
 * Validates a numerical value for coordinate parsing.
 * Used to validate degrees, minutes, and seconds components.
 * 
 * @param {mixed} value - Value to validate
 * @param {string} [type='component'] - Component type for error messages
 * @throws {ParseError} If value cannot be converted to valid number
 * @returns {number} Validated numerical value
 */
export function validateNumerical(value, type = 'component') {
  const num = Number(value);

  if (Number.isNaN(num)) {
    throw new ParseError(value, 'numerical value', { type });
  }

  if (!Number.isFinite(num)) {
    throw new ParseError(value, 'finite numerical value', { type });
  }

  return num;
}

/**
 * Validates cardinal direction character.
 * Must be one of: N, S, E, W (case-insensitive).
 * 
 * @param {string} cardinal - Cardinal direction to validate
 * @param {string} [mode='both'] - Validation mode: 'meridional' (N/S), 'zonal' (E/W), or 'both'
 * @throws {ParseError} If cardinal is invalid
 * @returns {string} Uppercase cardinal direction
 */
export function validateCardinal(cardinal, mode = 'both') {
  if (typeof cardinal !== 'string' || cardinal.length !== 1) {
    throw new ParseError(cardinal, 'single character cardinal direction', { mode });
  }

  const upper = cardinal.toUpperCase();

  if (mode === 'meridional' || mode === 'both') {
    if (upper === 'N' || upper === 'S') {
      return upper;
    }
  }

  if (mode === 'zonal' || mode === 'both') {
    if (upper === 'E' || upper === 'W') {
      return upper;
    }
  }

  throw new ParseError(cardinal, `cardinal direction [${mode}]`, { mode });
}

/**
 * Checks if a floating-point number suffers from exponential notation issues.
 * Some calculations can result in very small numbers (e.g., 1e-15) which
 * cannot be accurately represented. This is critical for ellipsoid calculations.
 * 
 * @param {number} value - Value to check
 * @returns {boolean} True if value uses exponential notation
 */
export function hasExponentialNotation(value) {
  if (!Number.isFinite(value)) {
    return false;
  }
  return value.toString().includes('e');
}

/**
 * Validates that a coordinate pair hasn't crossed the limits of
 * numerical precision.
 * Warns if values are approaching exponential notation representation.
 * 
 * @param {number} latitude - Latitude in decimal degrees
 * @param {number} longitude - Longitude in decimal degrees
 * @throws {Error} If either coordinate has exponential notation issues
 * @returns {boolean} True if coordinates are valid
 */
export function validateCoordinatePrecision(latitude, longitude) {
  if (hasExponentialNotation(latitude)) {
    throw new Error(
      `Latitude precision loss detected. Value: ${latitude}. ` +
      'This may indicate numerical overflow. Consider using alternative calculation methods.'
    );
  }

  if (hasExponentialNotation(longitude)) {
    throw new Error(
      `Longitude precision loss detected. Value: ${longitude}. ` +
      'This may indicate numerical overflow. Consider using alternative calculation methods.'
    );
  }

  return true;
}

/**
 * Validates degrees component in DMS (Degrees, Minutes, Seconds) format.
 * Degrees must be non-negative and within hemispheric bounds.
 * 
 * @param {number} degrees - Degrees value
 * @param {number} maxDegrees - Maximum allowed degrees for this coordinate type
 * @throws {Error} If degrees are invalid
 * @returns {number} Validated degrees
 */
export function validateDegrees(degrees, maxDegrees = 180) {
  const deg = validateNumerical(degrees, 'degrees');

  if (deg < 0) {
    throw new ParseError(degrees, 'non-negative degrees', { type: 'degrees' });
  }

  if (deg > maxDegrees) {
    throw new ParseError(degrees, `degrees between 0 and ${maxDegrees}`, { type: 'degrees' });
  }

  return deg;
}

/**
 * Validates minutes component in DMS format.
 * Minutes must be in the range [0, 60).
 * 
 * @param {number} minutes - Arc minutes value
 * @throws {Error} If minutes are invalid
 * @returns {number} Validated minutes
 */
export function validateMinutes(minutes) {
  const min = validateNumerical(minutes, 'minutes');

  if (min < 0 || min >= ANGULAR.MINUTES_PER_DEGREE) {
    throw new ParseError(
      minutes,
      `arc minutes between 0 and ${ANGULAR.MINUTES_PER_DEGREE}`,
      { type: 'minutes' }
    );
  }

  return min;
}

/**
 * Validates seconds component in DMS format.
 * Seconds must be in the range [0, 60).
 * 
 * @param {number} seconds - Arc seconds value
 * @throws {Error} If seconds are invalid
 * @returns {number} Validated seconds
 */
export function validateSeconds(seconds) {
  const sec = validateNumerical(seconds, 'seconds');

  if (sec < 0 || sec >= ANGULAR.SECONDS_PER_MINUTE) {
    throw new ParseError(
      seconds,
      `arc seconds between 0 and ${ANGULAR.SECONDS_PER_MINUTE}`,
      { type: 'seconds' }
    );
  }

  return sec;
}

/**
 * Validates that a value is a finite number within reasonable bounds.
 * Used as a general-purpose numerical validation.
 * 
 * @param {mixed} value - Value to validate
 * @param {number} [min=-Infinity] - Minimum allowed value
 * @param {number} [max=Infinity] - Maximum allowed value
 * @throws {Error} If value is not valid
 * @returns {number} Validated value
 */
export function validateNumber(value, min = -Infinity, max = Infinity) {
  const num = Number(value);

  if (Number.isNaN(num) || !Number.isFinite(num)) {
    throw new ParseError(value, 'finite number', { min, max });
  }

  if (num < min || num > max) {
    throw new ParseError(value, `number between ${min} and ${max}`, { min, max });
  }

  return num;
}

/**
 * Checks if two floating-point numbers are approximately equal
 * within the configured tolerance.
 * Essential for comparison operations in navigation calculations.
 * 
 * @param {number} a - First value
 * @param {number} b - Second value
 * @param {number} [tolerance] - Custom tolerance (uses PRECISION.COMPARISON_TOLERANCE if omitted)
 * @returns {boolean} True if values are approximately equal
 */
export function approximatelyEqual(a, b, tolerance = PRECISION.COMPARISON_TOLERANCE) {
  return Math.abs(a - b) < tolerance;
}

/**
 * Validates that a coordinate is not at a singularity point.
 * Certain locations (poles, dateline) require special handling.
 * 
 * @param {number} latitude - Latitude in decimal degrees
 * @param {number} longitude - Longitude in decimal degrees
 * @returns {Object} Information about singularities
 */
export function checkSingularities(latitude, longitude) {
  return {
    atNorthPole: approximatelyEqual(latitude, 90),
    atSouthPole: approximatelyEqual(latitude, -90),
    atDateline: approximatelyEqual(Math.abs(longitude), 180),
    nearDateline: Math.abs(Math.abs(longitude) - 180) < 0.1
  };
}
