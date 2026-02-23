/**
 * Copyright (c) 2009-2026, Francesco Ugolini
 * Licensed under the MIT License
 * See LICENSE file for details
 */

/**
 * @fileoverview Navigation calculator classes for the NaviLib library.
 * Implements the classical Mercator navigation problems:
 * 1. First Problem: calculate bearing and distance between two positions
 * 2. Second Problem: calculate final position from initial position, bearing, and distance
 * 
 * Uses WGS84 ellipsoid for accurate geode ic calculations suitable for ECDIS.
 * 
 * @author Francesco Ugolini
 * @version 0.1.0
 */

import {
  WGS84,
  DISTANCE,
  ANGULAR,
  PRECISION
} from './Constants.js';

import {
  CalculationError
} from './Errors.js';

import {
  validateLatitude,
  validateLongitude,
  validateDistance,
  validateCoordinatePrecision,
  checkSingularities
} from './Validators.js';

import {
  toRadians,
  toDegrees,
  roundTo,
  safeDivide,
  wrapLongitude
} from './Converters.js';

import { Latitude, Longitude } from './Coordinate.js';

/**
 * Calculates increasing latitude (Mercator's latitude) for a given latitude.
 * This is essential for Mercator projection calculations and navigation problems.
 * 
 * The increasing latitude represents the "stretched" latitude in Mercator projection
 * and is used to calculate rhumb lines (loxodromes).
 * 
 * @class IncreasingLatitude
 */
class IncreasingLatitude {
  /**
   * Gets the increasing latitude (Mercator latitude) for a given latitude.
   * Uses the WGS84 ellipsoid for accuracy.
   * 
   * @param {number} latitude - Latitude in decimal degrees
   * @returns {number} Increasing latitude value
   * 
   * @throws {Error} If calculation encounters numerical issues
   */
  static calculate(latitude) {
    validateLatitude(latitude);

    const latRad = toRadians(latitude);
    const absLat = Math.abs(latitude);
    const e2 = WGS84.ECCENTRICITY_SQUARED;

    // Approximate increasing latitude for sphere
    const approximated =
      (10800 / (Math.PI * Math.log(10))) *
      Math.log10(Math.tan(Math.PI / 4 + latRad / 2));

    // Calculate first correction (linear eccentricity term)
    const firstCorrection = e2 * Math.sin(toRadians(absLat));

    // Calculate higher-order corrections (up to 8th term for precision)
    let secondCorrection = 0;
    for (let n = 2; n < PRECISION.ELLIPSOID_ITERATIONS; n++) {
      const term =
        (1 / (n + 1)) *
        Math.pow(e2, n) *
        Math.pow(Math.sin(toRadians(latitude)), n + 1);
      secondCorrection += term;
    }

    const correction = (10800 / Math.PI) * (firstCorrection + secondCorrection);
    const result = approximated - correction;

    // Validate result for exponential notation issues
    if (result.toString().includes('e')) {
      throw new CalculationError(
        'increasing latitude calculation',
        'Result contains exponential notation indicating numerical overflow',
        { latitude, result }
      );
    }

    return result;
  }
}

/**
 * Calculates the track (bearing and distance) between two geographical positions.
 * Implements the first classical problem of navigation.
 * 
 * @class Track
 */
export class Track {
  #bearing;
  #distance;

  /**
   * Creates an empty Track instance.
   * Call setFromPositions() to calculate bearing and distance.
   */
  constructor() {
    this.#bearing = 0;
    this.#distance = 0;
  }

  /**
   * Calculates the bearing and distance between two positions.
   * Uses the Mercator method with rhumb line (loxodrome) calculations.
   * 
   * This method should be called first before accessing bearing or distance.
   * 
   * @param {Latitude|number} latitudeA - Initial latitude
   * @param {Longitude|number} longitudeA - Initial longitude
   * @param {Latitude|number} latitudeB - Final latitude
   * @param {Longitude|number} longitudeB - Final longitude
   * 
   * @throws {Error} If positions are invalid or calculation fails
   * 
   * @returns {Track} Returns this instance for method chaining
   */
  setFromPositions(latitudeA, longitudeA, latitudeB, longitudeB) {
    // Extract numeric values from Coordinate objects if necessary
    const latA = latitudeA instanceof Latitude ? latitudeA.getDecimal() : latitudeA;
    const lonA = longitudeA instanceof Longitude ? longitudeA.getDecimal() : longitudeA;
    const latB = latitudeB instanceof Latitude ? latitudeB.getDecimal() : latitudeB;
    const lonB = longitudeB instanceof Longitude ? longitudeB.getDecimal() : longitudeB;

    // Validate all coordinates
    validateLatitude(latA);
    validateLongitude(lonA);
    validateLatitude(latB);
    validateLongitude(lonB);
    validateCoordinatePrecision(latA, lonA);
    validateCoordinatePrecision(latB, lonB);

    // Check for singularities (poles, dateline)
    const singularities = checkSingularities(latA, lonA);
    if (singularities.atNorthPole || singularities.atSouthPole) {
      throw new CalculationError(
        'track calculation',
        'Initial position is at a pole singularity'
      );
    }

    // Calculate latitude difference
    let latitudeDifference;
    if ((latA > 0 && latB < 0) || (latA < 0 && latB > 0)) {
      latitudeDifference = (Math.abs(latB) + Math.abs(latA)) * DISTANCE.NAUTICAL_MILES_PER_DEGREE;
    } else if (latA <= latB) {
      latitudeDifference = (latB - latA) * DISTANCE.NAUTICAL_MILES_PER_DEGREE;
    } else {
      latitudeDifference = (latA - latB) * DISTANCE.NAUTICAL_MILES_PER_DEGREE;
    }

    // Calculate longitude difference
    let longitudeDifference;
    const lonDiff = lonB - lonA;
    const absDiff = Math.abs(lonDiff);

    if (absDiff > 180) {
      // Dateline crossing
      longitudeDifference = (360 - absDiff) * DISTANCE.NAUTICAL_MILES_PER_DEGREE * Math.cos(toRadians(latA));
    } else {
      longitudeDifference = absDiff * DISTANCE.NAUTICAL_MILES_PER_DEGREE * Math.cos(toRadians(latA));
    }

    // Calculate increasing latitude difference
    const incLatA = IncreasingLatitude.calculate(latA);
    const incLatB = IncreasingLatitude.calculate(latB);

    let incLatDifference;
    const meridionalA = latA >= 0 ? 1 : -1;
    const meridionalB = latB >= 0 ? 1 : -1;

    if ((meridionalA === 1 && meridionalB === -1) || (meridionalA === -1 && meridionalB === 1)) {
      incLatDifference = Math.abs(incLatB) + Math.abs(incLatA);
    } else if (incLatA <= incLatB) {
      incLatDifference = incLatB - incLatA;
    } else {
      incLatDifference = incLatA - incLatB;
    }

    // Calculate bearing
    let bearing;
    let tangent; // Declare tangent in broader scope
    if (latitudeDifference === 0 && incLatDifference === 0) {
      bearing = 0;
      tangent = 0;
    } else {
      tangent = safeDivide(longitudeDifference, incLatDifference, 0);
      let quadBearing = toDegrees(Math.atan(tangent));
      bearing = this._quadrantalToCircular(quadBearing, latA, lonA, latB, lonB);
    }

    // Calculate distance
    let distance;
    if (latitudeDifference === 0) {
      distance = Math.abs(longitudeDifference);
    } else {
      distance = safeDivide(latitudeDifference, Math.cos(toRadians(Math.abs(toDegrees(Math.atan(tangent))))), 0);
    }

    this.#bearing = bearing;
    this.#distance = Math.abs(distance);

    validateCoordinatePrecision(this.#bearing, this.#distance);

    return this;
  }

  /**
   * Gets the bearing to the final position (circular format, 0–360°).
   * 
   * @returns {number} Bearing in decimal degrees
   * 
   * @throws {Error} If setFromPositions() has not been called
   */
  getBearing() {
    if (this.#bearing === undefined) {
      throw new Error('Track has not been calculated. Call setFromPositions() first.');
    }
    return this.#bearing;
  }

  /**
   * Gets the bearing, rounded to specified precision.
   * 
   * @param {number} [decimalPlaces=PRECISION.DEFAULT_DECIMAL_PLACES] - Decimal places
   * @returns {number} Rounded bearing
   */
  getBearingRounded(decimalPlaces = PRECISION.DEFAULT_DECIMAL_PLACES) {
    return roundTo(this.getBearing(), decimalPlaces);
  }

  /**
   * Gets the distance to the final position (in nautical miles).
   * 
   * @returns {number} Distance in nautical miles
   * 
   * @throws {Error} If setFromPositions() has not been called
   */
  getDistance() {
    if (this.#distance === undefined) {
      throw new Error('Track has not been calculated. Call setFromPositions() first.');
    }
    return this.#distance;
  }

  /**
   * Gets the distance, rounded to specified precision.
   * 
   * @param {number} [decimalPlaces=PRECISION.DEFAULT_DECIMAL_PLACES] - Decimal places
   * @returns {number} Rounded distance
   */
  getDistanceRounded(decimalPlaces = PRECISION.DEFAULT_DECIMAL_PLACES) {
    return roundTo(this.getDistance(), decimalPlaces);
  }

  /**
   * Converts quadrantal bearing to circular using position context.
   * 
   * @private
   * @param {number} quadBearing - Quadrantal bearing (0–90)
   * @param {number} latA - Initial latitude
   * @param {number} lonA - Initial longitude
   * @param {number} latB - Final latitude
   * @param {number} lonB - Final longitude
   * @returns {number} Circular bearing (0–360)
   */
  _quadrantalToCircular(quadBearing, latA, lonA, latB, lonB) {
    const meridionalA = latA >= 0 ? 1 : -1;
    const meridionalB = latB >= 0 ? 1 : -1;
    const zonalA = lonA >= 0 ? 1 : -1;
    const zonalB = lonB >= 0 ? 1 : -1;

    if (meridionalA === 1 && zonalA === 1 && meridionalB === 1 && zonalB === 1) {
      return quadBearing;
    } else if (meridionalA === 1 && zonalA === -1 && meridionalB === 1 && zonalB === -1) {
      return 360 - quadBearing;
    } else if (meridionalA === -1 && zonalA === 1 && meridionalB === -1 && zonalB === 1) {
      return 180 - quadBearing;
    } else if (meridionalA === -1 && zonalA === -1 && meridionalB === -1 && zonalB === -1) {
      return 180 + quadBearing;
    }

    // Default fallback
    return quadBearing;
  }

  /**
   * Returns a formatted object representation of the track.
   * 
   * @returns {Object} Track information
   */
  toObject() {
    return {
      bearing: this.getBearingRounded(),
      distance: this.getDistanceRounded(),
      bearingRaw: this.getBearing(),
      distanceRaw: this.getDistance()
    };
  }
}

/**
 * Calculates the final position given initial position, bearing, and distance.
 * Implements the second classical problem of navigation.
 * 
 * @class Position
 */
export class Position {
  #latitude;
  #longitude;

  /**
   * Creates an empty Position instance.
   * Call setFromTrack() to calculate the final position.
   */
  constructor() {
    this.#latitude = 0;
    this.#longitude = 0;
  }

  /**
   * Calculates the final position from an initial position, bearing, and distance.
   * Uses Mercator method calculations for accuracy.
   * 
   * @param {Latitude|number} latitudeA - Initial latitude
   * @param {Longitude|number} longitudeA - Initial longitude
   * @param {number} bearing - Course bearing in degrees (0–360°)
   * @param {number} distance - Distance in nautical miles
   * 
   * @throws {Error} If parameters are invalid or calculation fails
   * 
   * @returns {Position} Returns this instance for method chaining
   */
  setFromTrack(latitudeA, longitudeA, bearing, distance) {
    // Extract values from Coordinate objects if necessary
    const latA = latitudeA instanceof Latitude ? latitudeA.getDecimal() : latitudeA;
    const lonA = longitudeA instanceof Longitude ? longitudeA.getDecimal() : longitudeA;

    // Validate inputs
    validateLatitude(latA);
    validateLongitude(lonA);
    validateCoordinatePrecision(latA, lonA);
    const brg = Number(bearing);
    if (Number.isNaN(brg) || !Number.isFinite(brg)) {
      throw new Error(`Invalid bearing: ${bearing}`);
    }
    validateDistance(distance);

    // Check for singularities
    const singularities = checkSingularities(latA, lonA);
    if (singularities.atNorthPole) {
      throw new CalculationError(
        'position calculation',
        'Initial latitude is at North Pole'
      );
    }
    if (singularities.atSouthPole) {
      throw new CalculationError(
        'position calculation',
        'Initial latitude is at South Pole'
      );
    }

    // Normalize bearing
    let normalizedBearing = brg % 360;
    if (normalizedBearing < 0) normalizedBearing += 360;

    // Convert bearing to quadrantal for calculation
    let quadBearing;
    if (normalizedBearing <= 90) {
      quadBearing = normalizedBearing;
    } else if (normalizedBearing <= 180) {
      quadBearing = 180 - normalizedBearing;
    } else if (normalizedBearing <= 270) {
      quadBearing = normalizedBearing - 180;
    } else {
      quadBearing = 360 - normalizedBearing;
    }

    // Calculate latitude difference
    const latDiff = distance * Math.cos(toRadians(quadBearing));
    let latB;
    if (normalizedBearing > 90 && normalizedBearing < 270) {
      latB = latA - latDiff / DISTANCE.NAUTICAL_MILES_PER_DEGREE;
    } else {
      latB = latA + latDiff / DISTANCE.NAUTICAL_MILES_PER_DEGREE;
    }

    // Clamp to valid range
    if (latB > 90) latB = 90;
    if (latB < -90) latB = -90;

    validateLatitude(latB);

    // Calculate increasing latitude difference
    const incLatA = IncreasingLatitude.calculate(latA);
    const incLatB = IncreasingLatitude.calculate(latB);

    const meridionalA = latA >= 0 ? 1 : -1;
    const meridionalB = latB >= 0 ? 1 : -1;

    let incLatDiff;
    if ((meridionalA === 1 && meridionalB === -1) || (meridionalA === -1 && meridionalB === 1)) {
      incLatDiff = Math.abs(incLatB) + Math.abs(incLatA);
    } else if (incLatA <= incLatB) {
      incLatDiff = incLatB - incLatA;
    } else {
      incLatDiff = incLatA - incLatB;
    }

    // Calculate longitude difference
    let lonDiff;
    if (normalizedBearing === 90 || normalizedBearing === 270) {
      lonDiff = (distance * Math.sin(toRadians(quadBearing))) / Math.cos(toRadians(latA));
    } else {
      lonDiff = incLatDiff * Math.tan(toRadians(quadBearing));
    }

    let lonB;
    if (normalizedBearing > 180) {
      lonB = lonA - lonDiff / DISTANCE.NAUTICAL_MILES_PER_DEGREE;
    } else {
      lonB = lonA + lonDiff / DISTANCE.NAUTICAL_MILES_PER_DEGREE;
    }

    // Handle wrapping at dateline
    lonB = wrapLongitude(lonB);

    validateLongitude(lonB);
    validateCoordinatePrecision(latB, lonB);

    this.#latitude = latB;
    this.#longitude = lonB;

    return this;
  }

  /**
   * Gets the final latitude as a Latitude object.
   * 
   * @returns {Latitude} Final latitude
   * 
   * @throws {Error} If setFromTrack() has not been called
   */
  getLatitude() {
    if (this.#latitude === undefined) {
      throw new Error('Position has not been calculated. Call setFromTrack() first.');
    }
    return new Latitude(this.#latitude);
  }

  /**
   * Gets the final longitude as a Longitude object.
   * 
   * @returns {Longitude} Final longitude
   * 
   * @throws {Error} If setFromTrack() has not been called
   */
  getLongitude() {
    if (this.#longitude === undefined) {
      throw new Error('Position has not been calculated. Call setFromTrack() first.');
    }
    return new Longitude(this.#longitude);
  }

  /**
   * Gets the final latitude in decimal degrees.
   * 
   * @returns {number} Latitude in decimal degrees
   */
  getLatitudeDecimal() {
    return this.#latitude;
  }

  /**
   * Gets the final longitude in decimal degrees.
   * 
   * @returns {number} Longitude in decimal degrees
   */
  getLongitudeDecimal() {
    return this.#longitude;
  }

  /**
   * Returns a formatted object representation of the position.
   * 
   * @returns {Object} Position information with multiple formats
   */
  toObject() {
    const lat = this.getLatitude();
    const lon = this.getLongitude();

    return {
      latitude: {
        decimal: lat.getDecimalRounded(),
        degMin: lat.formatDegMin(),
        dms: lat.formatDMS()
      },
      longitude: {
        decimal: lon.getDecimalRounded(),
        degMin: lon.formatDegMin(),
        dms: lon.formatDMS()
      },
      raw: {
        latitude: lat.getDecimal(),
        longitude: lon.getDecimal()
      }
    };
  }
}

export default { Track, Position };
