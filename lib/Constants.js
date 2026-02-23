/**
 * Copyright (c) 2009-2026, Francesco Ugolini
 * Licensed under the MIT License
 * See LICENSE file for details
 */

/**
 * @fileoverview Global constants and configuration for the NaviLib navigation library.
 * Defines WGS84 ellipsoid parameters and standard maritime values suitable
 * for mission-critical ECDIS applications.
 * 
 * All values conform to international maritime standards and the
 * WGS84 (World Geodetic System 1984) ellipsoid specification.
 * 
 * @author Francesco Ugolini
 * @version 0.1.0
 */

/**
 * WGS84 Ellipsoid Parameters
 * Used for accurate geodetic calculations on Earth's surface.
 * These values are internationally standardised and utilised by GPS systems.
 * 
 * @type {Object}
 * @constant
 */
export const WGS84 = Object.freeze({
  /**
   * Semi-major axis (equatorial radius) in metres
   * @type {number}
   */
  SEMI_MAJOR_AXIS: 6378137.0,

  /**
   * Semi-minor axis (polar radius) in metres
   * @type {number}
   */
  SEMI_MINOR_AXIS: 6356752.3142,

  /**
   * First eccentricity squared (computed value)
   * e² = (a² - b²) / a²
   * @type {number}
   */
  ECCENTRICITY_SQUARED: (6378137.0 ** 2 - 6356752.3142 ** 2) / (6378137.0 ** 2),

  /**
   * Flattening of the ellipsoid (computed value)
   * f = (a - b) / a
   * @type {number}
   */
  FLATTENING: (6378137.0 - 6356752.3142) / 6378137.0,

  /**
   * Mean radius in metres (commonly used approximation)
   * @type {number}
   */
  MEAN_RADIUS: 6371008.8
});

/**
 * Angular measurement constants
 * Used for standardised conversions between different angular units.
 * 
 * @type {Object}
 * @constant
 */
export const ANGULAR = Object.freeze({
  /**
   * π (Pi) - Ratio of circumference to diameter
   * @type {number}
   */
  PI: Math.PI,

  /**
   * Constant for converting degrees to radians
   * @type {number}
   */
  DEGREES_TO_RADIANS: Math.PI / 180,

  /**
   * Constant for converting radians to degrees
   * @type {number}
   */
  RADIANS_TO_DEGREES: 180 / Math.PI,

  /**
   * Constant for converting degrees to arc minutes (60 arc minutes per degree)
   * @type {number}
   */
  MINUTES_PER_DEGREE: 60,

  /**
   * Constant for converting arc minutes to arc seconds (60 arc seconds per minute)
   * @type {number}
   */
  SECONDS_PER_MINUTE: 60,

  /**
   * Constant for converting degrees to arc seconds (3600 arc seconds per degree)
   * @type {number}
   */
  SECONDS_PER_DEGREE: 3600,

  /**
   * Constant for converting minutes of arc to decimal degrees
   * @type {number}
   */
  DECIMAL_PLACES_MINUTES: 4,

  /**
   * Constant for converting seconds of arc to decimal degrees
   * @type {number}
   */
  DECIMAL_PLACES_SECONDS: 2,

  /**
   * Constant for rounding bearings to decimal places
   * @type {number}
   */
  DECIMAL_PLACES_BEARING: 6
});

/**
 * Coordinate bounds and validation ranges
 * Defines acceptable ranges for geographical coordinates.
 * 
 * @type {Object}
 * @constant
 */
export const COORDINATE_BOUNDS = Object.freeze({
  /**
   * Minimum latitude value in decimal degrees North of equator
   * @type {number}
   */
  LATITUDE_MIN: -90.0,

  /**
   * Maximum latitude value in decimal degrees North of equator
   * @type {number}
   */
  LATITUDE_MAX: 90.0,

  /**
   * Minimum longitude value in decimal degrees East of prime meridian
   * @type {number}
   */
  LONGITUDE_MIN: -180.0,

  /**
   * Maximum longitude value in decimal degrees East of prime meridian
   * @type {number}
   */
  LONGITUDE_MAX: 180.0,

  /**
   * Full circle in degrees (bearing bounds)
   * @type {number}
   */
  BEARING_MIN: 0.0,

  /**
   * Full circle upper bound (360° is equivalent to 0°)
   * @type {number}
   */
  BEARING_MAX: 360.0,

  /**
   * Half circle in degrees (semicircular bearing bounds)
   * @type {number}
   */
  SEMICIRCULAR_MAX: 180.0,

  /**
   * Quadrant in degrees (quadrantal bearing bounds)
   * @type {number}
   */
  QUADRANTAL_MAX: 90.0
});

/**
 * Cardinal direction constants
 * Used for textual representation of bearings and coordinates.
 * 
 * @type {Object}
 * @constant
 */
export const CARDINAL = Object.freeze({
  NORTH: 'N',
  SOUTH: 'S',
  EAST: 'E',
  WEST: 'W',

  /**
   * Numerical representation: North = +1, South = -1
   * @type {Object}
   */
  MERIDIONAL: {
    NORTH: 1,
    SOUTH: -1
  },

  /**
   * Numerical representation: East = +1, West = -1
   * @type {Object}
   */
  ZONAL: {
    EAST: 1,
    WEST: -1
  }
});

/**
 * Distance measurement constants
 * Standard maritime distance units.
 * 
 * @type {Object}
 * @constant
 */
export const DISTANCE = Object.freeze({
  /**
   * Nautical miles per degree of latitude
   * A nautical mile is 1 minute of arc on Earth's surface
   * @type {number}
   */
  NAUTICAL_MILES_PER_DEGREE: 60,

  /**
   * Metres per nautical mile (international definition)
   * @type {number}
   */
  METRES_PER_NAUTICAL_MILE: 1852,

  /**
   * Kilometres per nautical mile
   * @type {number}
   */
  KILOMETRES_PER_NAUTICAL_MILE: 1.852
});

/**
 * Bearing type definitions
 * Specifies the different conventions for representing bearings.
 * 
 * @type {Object}
 * @constant
 */
export const BEARING_TYPE = Object.freeze({
  /**
   * Circular bearing: 0° to 360°, measured clockwise from North
   * @type {string}
   */
  CIRCULAR: 'circular',

  /**
   * Semicircular bearing: 0° to 180°, with cardinal suffix (N/S)
   * Format: N078°E (Northeast), S045°W (Southwest), etc.
   * @type {string}
   */
  SEMICIRCULAR: 'semicircular',

  /**
   * Quadrantal bearing: 0° to 90° with two cardinal suffixes
   * Format: N078°E (North 78° East), S045°W (South 45° West), etc.
   * @type {string}
   */
  QUADRANTAL: 'quadrantal'
});

/**
 * Coordinate format definitions
 * Specifies different conventions for representing coordinates.
 * 
 * @type {Object}
 * @constant
 */
export const COORDINATE_FORMAT = Object.freeze({
  /**
   * Decimal degrees: 45.123456 N
   * @type {string}
   */
  DECIMAL_DEGREES: 'decimal_degrees',

  /**
   * Degrees and decimal minutes: 45° 12.3456' N
   * @type {string}
   */
  DEGREES_MINUTES: 'degrees_minutes',

  /**
   * Degrees, minutes, and seconds: 45° 12' 34.56" N
   * @type {string}
   */
  DEGREES_MINUTES_SECONDS: 'degrees_minutes_seconds',

  /**
   * Raw decimal format without cardinal direction: 45.123456
   * Requires external knowledge of hemisphere
   * @type {string}
   */
  RAW_DECIMAL: 'raw_decimal'
});

/**
 * System configuration for calculation precision
 * These settings control numerical accuracy and must be chosen carefully
 * for mission-critical applications.
 * 
 * @type {Object}
 * @constant
 */
export const PRECISION = Object.freeze({
  /**
   * Minimum value threshold to avoid floating point representation issues
   * Numbers smaller than this are considered zero
   * @type {number}
   */
  MIN_THRESHOLD: 1e-10,

  /**
   * Maximum precision decimal places for standard calculations
   * @type {number}
   */
  DEFAULT_DECIMAL_PLACES: 6,

  /**
   * Precision for ellipsoid calculations (higher precision requires more iterations)
   * @type {number}
   */
  ELLIPSOID_ITERATIONS: 8,

  /**
   * Tolerance for floating point comparisons
   * @type {number}
   */
  COMPARISON_TOLERANCE: 1e-9
});

/**
 * Unicode symbols for output formatting
 * Used when presenting results to users.
 * 
 * @type {Object}
 * @constant
 */
export const SYMBOLS = Object.freeze({
  DEGREE: '°',
  MINUTE: '′',
  SECOND: '″',
  PLUS: '+',
  MINUS: '−'
});
