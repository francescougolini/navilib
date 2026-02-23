/**
 * Copyright (c) 2009-2026, Francesco Ugolini
 * Licensed under the MIT License
 * See LICENSE file for details
 */

/**
 * @fileoverview Utility functions for angular and coordinate conversions.
 * Provides mathematical helper functions and conversions between different
 * angle representations and coordinate formats.
 * 
 * @author Francesco Ugolini
 * @version 0.1.0
 */

import { ANGULAR, PRECISION, COORDINATE_BOUNDS } from './Constants.js';
import { validateNumber } from './Validators.js';

/**
 * Converts an angle in degrees to radians.
 * 
 * @param {number} degrees - Angle in decimal degrees
 * @returns {number} Angle in radians
 */
export function toRadians(degrees) {
  return degrees * ANGULAR.DEGREES_TO_RADIANS;
}

/**
 * Converts an angle in radians to degrees.
 * 
 * @param {number} radians - Angle in radians
 * @returns {number} Angle in decimal degrees
 */
export function toDegrees(radians) {
  return radians * ANGULAR.RADIANS_TO_DEGREES;
}

/**
 * Calculates the coterminal angle within the range [0°, 360°).
 * If an angle is greater than 360°, this function returns the equivalent
 * angle that has a common terminal side.
 * 
 * For example:
 *   - 450° → 90°
 *   - 720° → 0°
 *   - 365° → 5°
 * 
 * Negative angles are converted to their positive equivalent:
 *   - -45° → 315°
 * 
 * @param {number} angle - Angle in decimal degrees (can be any value)
 * @returns {number} Coterminal angle in range [0°, 360°)
 */
export function getCoterminalAngle(angle) {
  let normalized = angle;

  // Handle negative angles
  if (normalized < 0) {
    normalized = ((normalized % 360) + 360) % 360;
  } else {
    normalized = normalized % 360;
  }

  return normalized;
}

/**
 * Converts a circular bearing (0°–360°, clockwise from North)
 * to a semicircular bearing (0°–180°, with cardinal prefix).
 * 
 * Semicircular bearings require an additional cardinal direction component
 * that must be determined from context.
 * 
 * @param {number} circularBearing - Bearing in degrees [0°, 360°]
 * @returns {number} Semicircular bearing in degrees [0°, 180°]
 */
export function circularToSemiCircular(circularBearing) {
  const bearing = getCoterminalAngle(circularBearing);

  if (bearing <= 180) {
    return bearing;
  } else {
    return 360 - bearing;
  }
}

/**
 * Converts a circular bearing (0°–360°, clockwise from North)
 * to a quadrantal bearing (0°–90° with two cardinal directions).
 * 
 * @param {number} circularBearing - Bearing in degrees [0°, 360°]
 * @returns {number} Quadrantal bearing component in degrees [0°, 90°]
 */
export function circularToQuadrantal(circularBearing) {
  const bearing = getCoterminalAngle(circularBearing);

  if (bearing <= 90) {
    return bearing;
  } else if (bearing <= 180) {
    return 180 - bearing;
  } else if (bearing <= 270) {
    return bearing - 180;
  } else {
    return 360 - bearing;
  }
}

/**
 * Converts degrees, arc minutes, and arc seconds to decimal degrees.
 * Handles both positive and negative values through cardinal direction.
 * 
 * Formula: decimal = degrees + (minutes / 60) + (seconds / 3600)
 * 
 * @param {number} degrees - Degrees component (integer or decimal)
 * @param {number} [minutes=0] - Arc minutes component
 * @param {number} [seconds=0] - Arc seconds component
 * @param {number} [sign=1] - Sign multiplier: 1 for positive, -1 for negative
 * @returns {number} Angle in decimal degrees
 * 
 * @example
 * dmsToDecimal(45, 30, 45, 1) // North 45° 30' 45" → 45.5125°
 * dmsToDecimal(45, 30, 45, -1) // South 45° 30' 45" → -45.5125°
 */
export function dmsToDecimal(degrees, minutes = 0, seconds = 0, sign = 1) {
  const deg = Math.abs(validateNumber(degrees));
  const min = Math.abs(validateNumber(minutes));
  const sec = Math.abs(validateNumber(seconds));

  return sign * (deg + min / ANGULAR.MINUTES_PER_DEGREE + sec / ANGULAR.SECONDS_PER_DEGREE);
}

/**
 * Converts decimal degrees to degrees, arc minutes, and arc seconds components.
 * Useful for displaying coordinates in traditional notation.
 * 
 * @param {number} decimalDegrees - Angle in decimal degrees
 * @returns {Object} Object with properties: degrees, minutes, seconds, sign
 * 
 * @example
 * decimalToDms(45.5125)
 * // Returns: { degrees: 45, minutes: 30, seconds: 44.999..., sign: 1 }
 */
export function decimalToDms(decimalDegrees) {
  const value = validateNumber(decimalDegrees);
  const sign = Math.sign(value) === 0 ? 1 : Math.sign(value);
  const absValue = Math.abs(value);

  const degrees = Math.floor(absValue);
  const minutesDecimal = (absValue - degrees) * ANGULAR.MINUTES_PER_DEGREE;
  const minutes = Math.floor(minutesDecimal);
  const seconds = (minutesDecimal - minutes) * ANGULAR.SECONDS_PER_MINUTE;

  return {
    degrees,
    minutes,
    seconds,
    sign
  };
}

/**
 * Converts decimal degrees to degrees and decimal minutes.
 * Commonly used for maritime navigation.
 * 
 * @param {number} decimalDegrees - Angle in decimal degrees
 * @returns {Object} Object with properties: degrees, minutes, sign
 * 
 * @example
 * decimalToDegmMin(45.5125)
 * // Returns: { degrees: 45, minutes: 30.75, sign: 1 }
 */
export function decimalToDegMin(decimalDegrees) {
  const value = validateNumber(decimalDegrees);
  const sign = Math.sign(value) === 0 ? 1 : Math.sign(value);
  const absValue = Math.abs(value);

  const degrees = Math.floor(absValue);
  const minutes = (absValue - degrees) * ANGULAR.MINUTES_PER_DEGREE;

  return {
    degrees,
    minutes,
    sign
  };
}

/**
 * Rounds a numerical value to a specified number of decimal places.
 * Uses the "round half away from zero" method for consistency.
 * 
 * This is critical for mission-critical applications where precise
 * rounding is required.
 * 
 * @param {number} value - Value to round
 * @param {number} [decimalPlaces=PRECISION.DEFAULT_DECIMAL_PLACES] - Number of decimal places
 * @returns {number} Rounded value
 * 
 * @example
 * roundTo(1.23456, 2) // 1.23
 * roundTo(1.2499, 2) // 1.25
 */
export function roundTo(value, decimalPlaces = PRECISION.DEFAULT_DECIMAL_PLACES) {
  const factor = Math.pow(10, decimalPlaces);
  return Math.round(value * factor) / factor;
}

/**
 * Converts an angle to a normalised form within 360°.
 * Ensures the result is always in the range [0°, 360°).
 * 
 * @param {number} angle - Angle in degrees
 * @returns {number} Normalised angle in range [0°, 360°)
 */
export function normaliseAngle(angle) {
  return getCoterminalAngle(angle);
}

/**
 * Calculates the difference of two angles, accounting for wrapping.
 * Returns the shortest angular difference between two bearings.
 * 
 * Result is always in the range [-180°, 180°].
 * 
 * @param {number} angle1 - First bearing in degrees
 * @param {number} angle2 - Second bearing in degrees
 * @returns {number} Angular difference in degrees
 * 
 * @example
 * angleDifference(10, 350) // 20 (shortest path)
 * angleDifference(0, 180) // 180
 * angleDifference(100, 50) // -50
 */
export function angleDifference(angle1, angle2) {
  let diff = angle2 - angle1;

  // Normalise to range [-180, 180]
  while (diff > 180) {
    diff -= 360;
  }
  while (diff < -180) {
    diff += 360;
  }

  return diff;
}

/**
 * Calculates the mean of two angles, accounting for circular nature.
 * Useful for interpolation and averaging of bearings.
 * 
 * @param {number} angle1 - First bearing in degrees
 * @param {number} angle2 - Second bearing in degrees
 * @returns {number} Mean bearing in degrees
 */
export function meanAngle(angle1, angle2) {
  const norm1 = normaliseAngle(angle1);
  const norm2 = normaliseAngle(angle2);
  const diff = angleDifference(norm1, norm2);

  return normaliseAngle(norm1 + diff / 2);
}

/**
 * Scales a bearing difference by a fraction for interpolation.
 * Used when calculating intermediate positions along a course.
 * 
 * @param {number} startBearing - Starting bearing in degrees
 * @param {number} endBearing - Ending bearing in degrees
 * @param {number} fraction - Interpolation factor [0, 1]
 * @returns {number} Interpolated bearing in degrees
 */
export function interpolateBearing(startBearing, endBearing, fraction) {
  const start = normaliseAngle(startBearing);
  const end = normaliseAngle(endBearing);
  const diff = angleDifference(start, end);

  return normaliseAngle(start + diff * fraction);
}

/**
 * Wraps a longitude value to the standard range [-180°, 180°].
 * The same geographical location can be represented at multiple
 * longitude values (e.g., -179° and 181° are adjacent points).
 * 
 * @param {number} longitude - Longitude in decimal degrees
 * @returns {number} Longitude in range [-180°, 180°]
 * 
 * @example
 * wrapLongitude(200) // -160
 * wrapLongitude(-200) // 160
 * wrapLongitude(0) // 0
 */
export function wrapLongitude(longitude) {
  let lon = longitude;

  while (lon > 180) {
    lon -= 360;
  }

  while (lon < -180) {
    lon += 360;
  }

  return lon;
}

/**
 * Determines if a longitude crossing the international date line occurs.
 * This is important when calculating courses that span the ±180° boundary.
 * 
 * @param {number} lon1 - First longitude in decimal degrees
 * @param {number} lon2 - Second longitude in decimal degrees
 * @returns {boolean} True if date line crossing is detected
 */
export function crossesDateline(lon1, lon2) {
  const diff = Math.abs(lon2 - lon1);
  return diff > COORDINATE_BOUNDS.LONGITUDE_MAX;
}

/**
 * Calculates the sign of a number, returning 1, -1, or 0.
 * Extended version of Math.sign with explicit zero handling.
 * 
 * @param {number} value - Value to evaluate
 * @returns {number} 1 if positive, -1 if negative, 0 if zero
 */
export function sign(value) {
  if (value > 0) return 1;
  if (value < 0) return -1;
  return 0;
}

/**
 * Constrains a value to a specified range.
 * Useful for clamping calculated values to valid bounds.
 * 
 * @param {number} value - Value to constrain
 * @param {number} min - Minimum bound (inclusive)
 * @param {number} max - Maximum bound (inclusive)
 * @returns {number} Constrained value
 */
export function clamp(value, min, max) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/**
 * Checks if a value is very close to zero (within tolerance).
 * Important for avoiding division by zero and other numerical errors.
 * 
 * @param {number} value - Value to check
 * @param {number} [tolerance=PRECISION.MIN_THRESHOLD] - Tolerance threshold
 * @returns {boolean} True if value is approximately zero
 */
export function isApproximatelyZero(value, tolerance = PRECISION.MIN_THRESHOLD) {
  return Math.abs(value) < tolerance;
}

/**
 * Safely divides two numbers, returning zero when division by zero occurs.
 * Used in navigation calculations to avoid infinity or NaN results.
 * 
 * @param {number} numerator - Numerator
 * @param {number} denominator - Denominator
 * @param {number} [defaultValue=0] - Value to return on division by zero
 * @returns {number} Result of division or default value
 */
export function safeDivide(numerator, denominator, defaultValue = 0) {
  if (isApproximatelyZero(denominator)) {
    return defaultValue;
  }
  return numerator / denominator;
}
