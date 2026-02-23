/**
 * Copyright (c) 2009-2026, Francesco Ugolini
 * Licensed under the MIT License
 * See LICENSE file for details
 */

/**
 * @fileoverview Example: a use case integrating multiple NaviLib components.
 * 
 * Scenario: a vessel sailing from Nuuk, Greenland to Santos, Brazil
 * - Initial position and destination are provided
 * - Calculate required bearing and distance
 * - Calculate intermediate waypoints
 * - Handle various error conditions
 */

import {
  Latitude,
  Longitude,
  Bearing,
  Track,
  Position,
  CalculationError,
  validateLatitude,
  validateLongitude,
  checkSingularities
} from './index.js';

/**
 * NavigationPlanner - Demonstrates full NaviLib integration
 */
class NavigationPlanner {
  constructor() {
    this.route = [];
    this.currentPosition = null;
  }

  /**
   * Plans a voyage from departure to destination
   */
  planVoyage(depLat, depLon, destLat, destLon) {
    console.log('\n=== VOYAGE PLANNING ===\n');

    // Step 1: parse and validate coordinates
    console.log('Step 1: Parsing and validating coordinates...');
    try {
      const departure = {
        lat: this._parseCoordinate(depLat, 'latitude'),
        lon: this._parseCoordinate(depLon, 'longitude')
      };

      const destination = {
        lat: this._parseCoordinate(destLat, 'latitude'),
        lon: this._parseCoordinate(destLon, 'longitude')
      };

      console.log(`✓ Departure: ${departure.lat.formatDegMin()}, ${departure.lon.formatDegMin()}`);
      console.log(`✓ Destination: ${destination.lat.formatDegMin()}, ${destination.lon.formatDegMin()}`);

      // Step 2: check for singularities
      console.log('\nStep 2: Checking for singularities...');
      const departure_sing = checkSingularities(departure.lat.getDecimal(), departure.lon.getDecimal());
      const destination_sing = checkSingularities(destination.lat.getDecimal(), destination.lon.getDecimal());

      if (departure_sing.atNorthPole || departure_sing.atSouthPole) {
        throw new Error('Cannot depart from a pole singularity');
      }
      if (destination_sing.nearDateline) {
        console.log('⚠ Warning: Destination near international dateline - special handling required');
      }
      console.log('✓ No critical singularities detected');

      // Step 3: calculate track
      console.log('\nStep 3: Calculating track (bearing and distance)...');
      const track = new Track();
      track.setFromPositions(
        departure.lat.getDecimal(),
        departure.lon.getDecimal(),
        destination.lat.getDecimal(),
        destination.lon.getDecimal()
      );

      const bearing = track.getBearingRounded();
      const distance = track.getDistanceRounded();

      console.log(`✓ Required bearing: ${bearing}°`);
      console.log(`✓ Distance: ${distance} nautical miles`);
      console.log(`✓ Estimated time: ${(distance / 15).toFixed(1)} hours at 15 knots`);

      // Step 4: create sailing orders
      console.log('\nStep 4: Generating sailing orders...');
      const sailingOrders = this._generateSailingOrders(bearing, distance);
      console.log(sailingOrders);

      // Step 5: calculate intermediate waypoints
      console.log('\nStep 5: Calculating intermediate waypoints...');
      const waypoints = this._calculateWaypoints(
        departure.lat.getDecimal(),
        departure.lon.getDecimal(),
        bearing,
        distance,
        5 // 5 waypoints
      );

      console.log(`✓ Generated ${waypoints.length} waypoints`);
      waypoints.forEach((wp, idx) => {
        console.log(
          `  WP${idx + 1}: ${wp.lat.formatDegMin()}, ${wp.lon.formatDegMin()} ` +
          `(${wp.distanceRemaining.toFixed(1)} nm remaining)`
        );
      });

      // Step 6: simulate vessel progress
      console.log('\nStep 6: Simulating vessel progress...');
      this._simulateVoyage(
        departure.lat.getDecimal(),
        departure.lon.getDecimal(),
        bearing,
        distance
      );

      return {
        departure,
        destination,
        bearing,
        distance,
        waypoints,
        sailingOrders
      };
    } catch (error) {
      return this._handleError(error);
    }
  }

  /**
   * Parses coordinate input (accepts various formats)
   */
  _parseCoordinate(input, type) {
    try {
      if (type === 'latitude') {
        validateLatitude(input);
        return new Latitude(input);
      } else if (type === 'longitude') {
        validateLongitude(input);
        return new Longitude(input);
      }
    } catch (error) {
      throw new Error(`Failed to parse ${type}: ${error.message}`);
    }
  }

  /**
   * Generates formatted sailing orders
   */
  _generateSailingOrders(bearing, distance) {
    const bearingObj = new Bearing(bearing);
    return `
      SAILING ORDERS
      ──────────────
      Steer: ${bearing.toFixed(2)}° (${bearingObj.getCardinalDirection()})
      Distance: ${distance.toFixed(2)} nautical miles
      ETA: ${(distance / 15).toFixed(1)} hours (at 15 knots)
      Maintain course unless otherwise instructed.
    `;
  }

  /**
   * Calculates intermediate waypoints
   */
  _calculateWaypoints(latA, lonA, bearing, totalDistance, count) {
    const waypoints = [];
    const interval = totalDistance / (count + 1);

    for (let i = 1; i <= count; i++) {
      const distance = interval * i;
      const remaining = totalDistance - distance;

      try {
        const position = new Position();
        position.setFromTrack(latA, lonA, bearing, distance);

        waypoints.push({
          lat: position.getLatitude(),
          lon: position.getLongitude(),
          distance,
          distanceRemaining: remaining
        });
      } catch (error) {
        console.error(`Failed to calculate waypoint ${i}: ${error.message}`);
      }
    }

    return waypoints;
  }

  /**
   * Simulates vessel progress and position updates
   */
  _simulateVoyage(latA, lonA, bearing, totalDistance) {
    const legs = [0.25, 0.5, 0.75, 1.0]; // Progress at 25%, 50%, 75%, 100%

    legs.forEach(progress => {
      try {
        const distance = totalDistance * progress;
        const position = new Position();
        position.setFromTrack(latA, lonA, bearing, distance);

        const percentage = Math.round(progress * 100);
        console.log(`\n  ${percentage}% Progress:`);
        console.log(`    Position: ${position.getLatitude().formatDegMin()}, ${position.getLongitude().formatDegMin()}`);
        console.log(`    Distance travelled: ${distance.toFixed(1)} nm`);
        console.log(`    Distance remaining: ${(totalDistance - distance).toFixed(1)} nm`);
      } catch (error) {
        console.error(`    Error at ${progress * 100}%: ${error.message}`);
      }
    });
  }

  /**
   * Comprehensive error handling
   */
  _handleError(error) {
    console.error('\n✗ VOYAGE PLANNING FAILED');
    console.error(`Error type: ${error.constructor.name}`);
    console.error(`Message: ${error.message}`);

    if (error instanceof CalculationError) {
      console.error(`Code: ${error.code}`);
      console.error('Context:', error.context);
      console.error(`Timestamp: ${error.timestamp}`);
    }

    // Generate audit log entry
    const auditEntry = {
      timestamp: new Date().toISOString(),
      errorType: error.constructor.name,
      message: error.message,
      severity: 'HIGH'
    };

    console.error('\nAudit log entry:');
    console.error(JSON.stringify(auditEntry, null, 2));

    return null;
  }
}

// ============================================================================
// MAIN EXECUTION - Example Voyage
// ============================================================================

console.log('\n╔' + '═'.repeat(70) + '╗');
console.log('║' + ' '.repeat(15) + 'NaviLib example' + ' '.repeat(20) + '║');
console.log('║' + ' '.repeat(20) + 'Nuuk → Santos route' + ' '.repeat(24) + '║');
console.log('╚' + '═'.repeat(70) + '╝');

const planner = new NavigationPlanner();

// Nuuk coordinates (64.1708°N, 51.7208°W = -51.7208 decimal)
// Santos coordinates (23.9459°S, 46.3116°W = -46.3116 decimal)
planner.planVoyage(
  64.1708,      // Nuuk latitude
  -51.7208,     // Nuuk longitude
  -23.9459,     // Santos latitude
  -46.3116      // Santos longitude
);

// ============================================================================
// DEMONSTRATE ERROR HANDLING
// ============================================================================

console.log('\n╔' + '═'.repeat(70) + '╗');
console.log('║' + ' '.repeat(25) + 'Error handling demo' + ' '.repeat(27) + '║');
console.log('╚' + '═'.repeat(70) + '╝');

console.log('\n1. Testing invalid latitude...');
try {
  new Latitude(95); // Out of range
} catch (error) {
  console.log(`✓ Caught: ${error.code} - ${error.message}`);
  console.log('  Context:', error.context);
}

console.log('\n2. Testing invalid longitude...');
try {
  new Longitude(200); // Out of range
} catch (error) {
  console.log(`✓ Caught: ${error.code} - ${error.message}`);
}

console.log('\n3. Testing invalid bearing...');
try {
  const invalidBearing = new Bearing(450); // Should normalise or throw
  console.log(`✓ Bearing normalised: ${invalidBearing.getCircular()}°`);
} catch (error) {
  console.log(`✓ Caught: ${error.message}`);
}

console.log('\n4. Testing bearing format conversion...');
try {
  const bearing = Bearing.fromQuadrantal('N45°E');
  console.log(`✓ Converted quadrantal bearing: ${bearing.getCircular()}° (circular)`);
  console.log(`  Cardinal direction: ${bearing.getCardinalDirection()}`);
} catch (error) {
  console.log(`✓ Caught: ${error.message}`);
}

// ============================================================================
// DEMONSTRATE COORDINATE FORMATS
// ============================================================================

console.log('\n╔' + '═'.repeat(70) + '╗');
console.log('║' + ' '.repeat(22) + 'Coordinate format demonstrations' + ' '.repeat(16) + '║');
console.log('╚' + '═'.repeat(70) + '╝');

const nuuk = new Latitude(64.1708);
const santos = new Longitude(-46.3116);

console.log('\nLatitude formats (Nuuk: 64.1708°N):');
console.log(`  Decimal:     ${nuuk.formatDecimal()}`);
console.log(`  Deg/Min:     ${nuuk.formatDegMin()}`);
console.log(`  DMS:         ${nuuk.formatDMS()}`);
console.log(`  Raw decimal: ${nuuk.getDecimal()}`);

console.log('\nLongitude Formats (Santos: 46.3116°W):');
console.log(`  Decimal:     ${santos.formatDecimal()}`);
console.log(`  Deg/Min:     ${santos.formatDegMin()}`);
console.log(`  DMS:         ${santos.formatDMS()}`);
console.log(`  Raw decimal: ${santos.getDecimal()}`);

// ============================================================================
// COMPLETION
// ============================================================================

console.log('\n╔' + '═'.repeat(70) + '╗');
console.log('║' + ' '.repeat(30) + 'Examples Complete' + ' '.repeat(23) + '║');
console.log('╚' + '═'.repeat(70) + '╝');

console.log('\nNaviLib successfully demonstrated:');
console.log('✓ Route planning (Track calculation)');
console.log('✓ Position calculation (Second problem)');
console.log('✓ Waypoint generation');
console.log('✓ Error handling and validation');
console.log('✓ Coordinate format conversions');
console.log('✓ Bearing operations');
console.log('✓ Singularity detection');

console.log('\nFor production use, review:');
console.log('  - README.md for complete API documentation');
console.log('  - QUICK_REFERENCE.md for common operations');

console.log('\n');
