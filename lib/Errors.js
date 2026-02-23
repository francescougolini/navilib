/**
 * Copyright (c) 2009-2026, Francesco Ugolini
 * Licensed under the MIT License
 * See LICENSE file for details
 */

/**
 * @fileoverview Custom error classes for the NaviLib navigation library.
 * These errors are designed for mission-critical nautical applications with
 * precise categorisation for debugging and logging.
 * 
 * @author Francesco Ugolini
 * @version 0.1.0
 */

/**
 * Base error class for all NaviLib-specific errors.
 * Provides enhanced error tracking and classification for mission-critical systems.
 * 
 * @class NaviLibError
 * @extends {Error}
 * @param {string} message - Error description
 * @param {string} [code] - Error code for system identification
 * @param {Object} [context] - Additional contextual information
 */
export class NaviLibError extends Error {
  constructor(message, code = 'NAVILIB_ERROR', context = {}) {
    super(message);
    this.name = 'NaviLibError';
    this.code = code;
    this.context = context;
    this.timestamp = new Date().toISOString();
    Error.captureStackTrace(this, this.constructor);
  }

  /**
   * Returns a formatted error report suitable for logging systems.
   * 
   * @returns {Object} Comprehensive error information
   */
  toReport() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      timestamp: this.timestamp,
      context: this.context,
      stack: this.stack
    };
  }
}

/**
 * Error thrown when coordinate (latitude/longitude) validation fails.
 * Indicates invalid geographical position parameters.
 * 
 * @class CoordinateError
 * @extends {NaviLibError}
 */
export class CoordinateError extends NaviLibError {
  constructor(message, context = {}) {
    super(message, 'COORDINATE_ERROR', context);
    this.name = 'CoordinateError';
  }
}

/**
 * Error thrown when latitude validation fails.
 * Latitude must be between -90° and +90°.
 * 
 * @class LatitudeError
 * @extends {CoordinateError}
 */
export class LatitudeError extends CoordinateError {
  constructor(value, context = {}) {
    super(
      `Latitude value is invalid. Expected value between -90° and +90°, received: ${value}`,
      { value, range: '[-90°, +90°]', ...context }
    );
    this.name = 'LatitudeError';
    this.code = 'LATITUDE_ERROR';
  }
}

/**
 * Error thrown when longitude validation fails.
 * Longitude must be between -180° and +180°.
 * 
 * @class LongitudeError
 * @extends {CoordinateError}
 */
export class LongitudeError extends CoordinateError {
  constructor(value, context = {}) {
    super(
      `Longitude value is invalid. Expected value between -180° and +180°, received: ${value}`,
      { value, range: '[-180°, +180°]', ...context }
    );
    this.name = 'LongitudeError';
    this.code = 'LONGITUDE_ERROR';
  }
}

/**
 * Error thrown when bearing validation fails.
 * Bearing must be between 0° and 360°.
 * 
 * @class BearingError
 * @extends {NaviLibError}
 */
export class BearingError extends NaviLibError {
  constructor(value, context = {}) {
    super(
      `Bearing value is invalid. Expected value between 0° and 360°, received: ${value}`,
      'BEARING_ERROR',
      { value, range: '[0°, 360°]', ...context }
    );
    this.name = 'BearingError';
  }
}

/**
 * Error thrown when conversion fails due to invalid input parameters.
 * Used in coordinate system conversions (circular to quadrantal, etc).
 * 
 * @class ConversionError
 * @extends {NaviLibError}
 */
export class ConversionError extends NaviLibError {
  constructor(fromFormat, toFormat, value, context = {}) {
    super(
      `Conversion failed from ${fromFormat} to ${toFormat} with value: ${value}`,
      'CONVERSION_ERROR',
      { fromFormat, toFormat, value, ...context }
    );
    this.name = 'ConversionError';
  }
}

/**
 * Error thrown when parsing user input fails.
 * Indicates invalid format or syntax in coordinate/bearing strings.
 * 
 * @class ParseError
 * @extends {NaviLibError}
 */
export class ParseError extends NaviLibError {
  constructor(input, expectedFormat, context = {}) {
    super(
      `Failed to parse input: "${input}". Expected format: ${expectedFormat}`,
      'PARSE_ERROR',
      { input, expectedFormat, ...context }
    );
    this.name = 'ParseError';
  }
}

/**
 * Error thrown when calculation fails due to numerical precision or overflow.
 * Common in ellipsoid calculations with extreme coordinates.
 * 
 * @class CalculationError
 * @extends {NaviLibError}
 */
export class CalculationError extends NaviLibError {
  constructor(operation, reason, context = {}) {
    super(
      `Calculation error during ${operation}: ${reason}`,
      'CALCULATION_ERROR',
      { operation, reason, ...context }
    );
    this.name = 'CalculationError';
  }
}

/**
 * Error thrown when invalid configuration is provided.
 * 
 * @class ConfigurationError
 * @extends {NaviLibError}
 */
export class ConfigurationError extends NaviLibError {
  constructor(setting, expectedType, received, context = {}) {
    super(
      `Configuration error for "${setting}". Expected ${expectedType}, received ${typeof received}`,
      'CONFIG_ERROR',
      { setting, expectedType, received, ...context }
    );
    this.name = 'ConfigurationError';
  }
}

/**
 * Error thrown when a distance value is invalid.
 * Distances must be non-negative finite numbers.
 * 
 * @class DistanceError
 * @extends {NaviLibError}
 */
export class DistanceError extends NaviLibError {
  constructor(value, context = {}) {
    super(
      `Distance value is invalid. Expected non-negative number, received: ${value}`,
      'DISTANCE_ERROR',
      { value, ...context }
    );
    this.name = 'DistanceError';
  }
}
