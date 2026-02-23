# NaviLib - Navigation library

## Overview

NaviLib is a nautical navigation library designed for educational and research purposes. The library provides bearing, coordinate, and trajectory calculations based on the WGS84 ellipsoid.

**Key characteristics:**
- WGS84 ellipsoid-based calculations
- Error handling and validation
- Multiple coordinate representation formats
- Numerical calculations with exponential overflow detection
- No external dependencies
- ES6 module architecture
- JSDoc documentation

## Installation

```bash
npm install @navilib/navigation
```

## Quick start

### Basic usage

```javascript
import { Bearing, Track, Position, Latitude, Longitude } from '@navilib/navigation';

// Create a bearing (cardinal degrees, 0° = North, 90° = East)
const bearing = new Bearing(45); // Northeast bearing
console.log(bearing.getCircular()); // 45
console.log(bearing.getCardinalDirection()); // NE

// Create coordinates
const latitude = new Latitude(48.8566); // Paris
const longitude = new Longitude(2.3522);

// Calculate track (bearing and distance between two positions)
const track = new Track();
track.setFromPositions(
  48.8566, 2.3522,   // Paris
  51.5074, -0.1278   // London
);
console.log(`Bearing: ${track.getBearingRounded()}°`);
console.log(`Distance: ${track.getDistanceRounded()} nm`);

// Calculate final position
const position = new Position();
position.setFromTrack(
  48.8566, 2.3522,   // Start position
  30,                 // Bearing (degrees)
  100                 // Distance (nautical miles)
);
console.log(position.getLatitude().formatDegMin());
console.log(position.getLongitude().formatDegMin());
```

## Core components

### Bearing class

Represents nautical bearings in multiple formats.

```javascript
import { Bearing } from '@navilib/navigation';

// Create from circular bearing (0–360°)
const bearing = new Bearing(45);

// Get various representations
bearing.getCircular();           // 45
bearing.getSemiCircular();       // 45
bearing.getQuadrantal();         // 45
bearing.getCardinalDirection();  // "NE"

// Create from quadrantal format
const brg1 = Bearing.fromQuadrantal("N45°E");

// Create from string (auto-detects format)
const brg2 = Bearing.fromString("045°");

// Cardinal operations
const reciprocal = bearing.reciprocal(); // 225° (return heading)
const offset = bearing.offset(10);       // 55° (adjust heading)
```

### Coordinate classes

#### Latitude

Represents geographical latitude (-90° to +90°, South to North).

```javascript
import { Latitude } from '@navilib/navigation';

// Create from decimal degrees
const lat = new Latitude(48.8566);

// Multiple output formats
lat.getDecimal();           // 48.8566
lat.formatDegMin();         // "48° 51.3960′ N"
lat.formatDMS();            // "48° 51′ 23.76″ N"
lat.formatDecimal();        // "48.856600 N"

// Component access
const dms = lat.getDMS();   // { degrees: 48, minutes: 51, seconds: 23.76, sign: 1 }
lat.getCardinal();          // "N"

// Create from string
const lat2 = Latitude.fromString("48 51.396 N");

// Create from DMS components
const lat3 = Latitude.fromDMS(48, 51, 23.76, "N");
```

#### Longitude

Represents geographical longitude (-180° to +180°, West to East).

```javascript
import { Longitude } from '@navilib/navigation';

// Create from decimal degrees
const lon = new Longitude(2.3522);

// Same methods as Latitude
lon.getDecimal();           // 2.3522
lon.formatDegMin();         // "2° 21.1320′ E"
lon.formatDMS();            // "2° 21′ 7.92″ E"

// Longitude wrapping
const wrapped = lon.wrap(); // Normalises to [-180°, 180°]

// Create from string
const lon2 = Longitude.fromString("2 21.132 E");

// Create from DMS
const lon3 = Longitude.fromDMS(2, 21, 7.92, "E");
```

### Navigation classes

#### Track

Calculates bearing and distance between two positions (First Problem of Navigation).

```javascript
import { Track } from '@navilib/navigation';

const track = new Track();

// Calculate from two positions
track.setFromPositions(
  48.8566,  // Latitude A (Paris)
  2.3522,   // Longitude A
  51.5074,  // Latitude B (London)
  -0.1278   // Longitude B
);

// Access results
track.getBearing();           // 356.14... (raw value)
track.getBearingRounded();    // 356.14 (6 decimal places)
track.getDistance();          // 210.90... nm (raw)
track.getDistanceRounded();   // 210.90 nm

// Method chaining
track
  .setFromPositions(A_lat, A_lon, B_lat, B_lon)
  .getBearing(); // Returns bearing immediately
```

#### Position

Calculates final position from initial position, bearing, and distance (Second Problem of Navigation).

```javascript
import { Position } from '@navilib/navigation';

const position = new Position();

// Calculate final position
position.setFromTrack(
  48.8566,  // Initial latitude
  2.3522,   // Initial longitude
  30,       // Bearing (degrees)
  100       // Distance (nautical miles)
);

// Access results
const finalLat = position.getLatitude();   // Returns Latitude object
const finalLon = position.getLongitude();  // Returns Longitude object

console.log(finalLat.formatDegMin());
console.log(finalLon.formatDegMin());

// Raw decimal values
position.getLatitudeDecimal();  // Decimal degrees
position.getLongitudeDecimal(); // Decimal degrees
```

## Constants and configuration

### WGS84 ellipsoid parameters

```javascript
import { WGS84 } from '@navilib/navigation';

WGS84.SEMI_MAJOR_AXIS;      // 6378137.0 metres
WGS84.SEMI_MINOR_AXIS;      // 6356752.3142 metres
WGS84.ECCENTRICITY_SQUARED; // e²
WGS84.FLATTENING;           // f
WGS84.MEAN_RADIUS;          // 6371008.8 metres
```

### Angular constants

```javascript
import { ANGULAR } from '@navilib/navigation';

ANGULAR.PI;                    // Math.PI
ANGULAR.DEGREES_TO_RADIANS;   // π/180
ANGULAR.RADIANS_TO_DEGREES;   // 180/π
ANGULAR.MINUTES_PER_DEGREE;   // 60
ANGULAR.SECONDS_PER_MINUTE;   // 60
ANGULAR.SECONDS_PER_DEGREE;   // 3600
```

### Coordinate bounds

```javascript
import { COORDINATE_BOUNDS } from '@navilib/navigation';

COORDINATE_BOUNDS.LATITUDE_MIN;     // -90.0
COORDINATE_BOUNDS.LATITUDE_MAX;     // 90.0
COORDINATE_BOUNDS.LONGITUDE_MIN;    // -180.0
COORDINATE_BOUNDS.LONGITUDE_MAX;    // 180.0
COORDINATE_BOUNDS.BEARING_MIN;      // 0.0
COORDINATE_BOUNDS.BEARING_MAX;      // 360.0
```

## Utility functions

### Angular conversions

```javascript
import { toRadians, toDegrees, getCoterminalAngle } from '@navilib/navigation';

toRadians(45);              // 0.7854... (π/4)
toDegrees(Math.PI / 4);     // 45

// Normalise angles to [0°, 360°)
getCoterminalAngle(450);    // 90
getCoterminalAngle(-45);    // 315
```

### Coordinate conversions

```javascript
import { dmsToDecimal, decimalToDms } from '@navilib/navigation';

// DMS to decimal
dmsToDecimal(48, 51, 23.76, 1);  // 48.8566

// Decimal to DMS
const dms = decimalToDms(48.8566);
// { degrees: 48, minutes: 51, seconds: 23.76, sign: 1 }
```

### Validation functions

```javascript
import { 
  validateLatitude, 
  validateLongitude, 
  validateBearing 
} from '@navilib/navigation';

try {
  validateLatitude(95);  // Throws LatitudeError
} catch (error) {
  console.error(error.message);
  console.error(error.code);    // 'LATITUDE_ERROR'
  console.error(error.context); // Additional context
}
```

## Error handling

The library provides an error hierarchy.

```javascript
import { 
  NaviLibError,
  LatitudeError, 
  LongitudeError,
  BearingError,
  ConversionError,
  ParseError,
  CalculationError
} from '@navilib/navigation';

try {
  const lat = new Latitude(95); // Invalid
} catch (error) {
  if (error instanceof LatitudeError) {
    console.error('Latitude error:', error.message);
    console.log(error.toReport()); // Detailed error report
  }
}
```

### Error report format

All NaviLib errors support `.toReport()` for comprehensive logging:

```javascript
error.toReport(); // Returns:
// {
//   name: 'LatitudeError',
//   code: 'LATITUDE_ERROR',
//   message: '...',
//   timestamp: '2024-02-22T10:30:00.000Z',
//   context: { ... },
//   stack: '...'
// }
```

## Suggested actions

### 1. Always validate input

```javascript
import { validateLatitude, validateLongitude } from '@navilib/navigation';

try {
  validateLatitude(userInput);
  validateLongitude(userInput);
} catch (error) {
  // Handle validation error
  console.error('Invalid coordinate:', error.message);
}
```

### 2. Handle singularities

```javascript
import { checkSingularities } from '@navilib/navigation';

const sing = checkSingularities(89.999, 0);
if (sing.nearDateline) {
  // Special handling for dateline calculations
}
```

### 3. Monitor numerical precision

```javascript
import { validateCoordinatePrecision } from '@navilib/navigation';

try {
  validateCoordinatePrecision(lat, lon);
} catch (error) {
  console.error('Precision limit exceeded:', error.message);
}
```

### 4. Use proper type checking

```javascript
import { Latitude, Longitude, Bearing } from '@navilib/navigation';

const lat = new Latitude(48.8566);
if (lat instanceof Latitude) {
  console.log('Valid latitude object');
}
```

### 5. Log errors for audit trails

```javascript
try {
  // Navigation calculation
} catch (error) {
  if (error instanceof NaviLibError) {
    const report = error.toReport();
    auditLog.write(JSON.stringify(report)); // Log failed calculation
  }
}
```

## Performance considerations

- **Bearing calculations:** O(1) complexity
- **Track calculations:** O(n) where n = ELLIPSOID_ITERATIONS (default: 8)
- **Position calculations:** O(n) where n = ELLIPSOID_ITERATIONS
- **Coordinate parsing:** O(m) where m = string length

For time-critical applications:
- Pre-compute tracks if possible
- Cache ellipsoid calculations
- Use raw decimal values instead of string parsing when available

## Standards compliance

- **Ellipsoid:** WGS84 (EPSG:4326)
- **Coordinate system:** Decimal degrees, signed
- **Distance units:** Nautical miles (international standard)
- **Angle measurements:** Decimal degrees (nautical convention)
- **Latitude bounds:** [-90°, +90°] (South to North)
- **Longitude bounds:** [-180°, +180°] (West to East)

## Limitations and known issues

### Pole singularities

Calculations around the North and South poles may encounter numerical instability. The library detects and rejects calculations at the poles with appropriate error messages.

```javascript
try {
  track.setFromPositions(90, 0, 89, 45); // From North Pole
} catch (error) {
  // CalculationError: "Initial position is at a pole singularity"
}
```

### Date line crossing

The library handles date line crossings (±180° longitude), but complex scenarios may require manual adjustment.

```javascript
import { crossesDateline, wrapLongitude } from '@navilib/navigation';

if (crossesDateline(lon1, lon2)) {
  // Handle dateline crossing
  const adjusted = wrapLongitude(lon2);
}
```

### Floating point precision

Very small coordinates approach floating-point exponential representation limits:

```javascript
import { hasExponentialNotation } from '@navilib/navigation';

if (hasExponentialNotation(result)) {
  console.warn('Result precision may be compromised');
}
```

## API reference

Full API documentation available via JSDoc comments in source files. Key classes and methods:

### Bearing
- `constructor(value, format?)`
- `getCircular()`
- `getCardinalDirection()`
- `reciprocal()`
- `offset(offset)`
- Static: `fromString()`, `fromQuadrantal()`, `fromSemiCircular()`

### Latitude, longitude
- `getDecimal()`
- `getDMS()`
- `getDegMin()`
- `formatDMS()`, `formatDegMin()`, `formatDecimal()`
- Static: `fromString()`, `fromDMS()`

### Track
- `setFromPositions(latA, lonA, latB, lonB)`
- `getBearing()`, `getBearingRounded()`
- `getDistance()`, `getDistanceRounded()`

### Position
- `setFromTrack(latitude, longitude, bearing, distance)`
- `getLatitude()`, `getLongitude()`
- `getLatitudeDecimal()`, `getLongitudeDecimal()`

## Testing

Run tests with:

```bash
npm test
```

## Contributing

Not currently accepting external contributions.

## ⚠️ Important disclaimer and liability notice

**CRITICAL LEGAL NOTICE: PLEASE READ CAREFULLY BEFORE USING THIS SOFTWARE**

### General disclaimer

NaviLib is provided "as-is" without any warranty of any kind, express or implied. The authors and contributors make no representation or warranty regarding the accuracy, completeness, reliability, or fitness for any particular purpose of the software or the calculations it produces.

### Not for mission-critical applications

**This software is NOT suitable for mission-critical applications.** Users must not rely on this software for:

- **Navigation systems** for aircraft, ships, vessels, or ground vehicles
- **Safety-critical** or life-critical applications
- **Military, defence, or emergency** operations  
- **Aircraft navigation, maritime navigation, or automated vehicle control**
- Any application where failure could result in loss of life, serious injury, or significant property damage

**If you intend to use this software in any mission-critical application, you do so entirely at your own risk and are solely responsible for:**
- Conducting comprehensive independent testing and validation
- Obtaining appropriate professional certifications
- Implementing redundant safety systems
- Ensuring compliance with all applicable regulatory requirements

### Maritime navigation — Professional standards apply

This software does **not** substitute for:
- Certified ECDIS (Electronic Chart Display & Information Systems)
- Professional navigators' training and expertise
- Official maritime charts and publications
- Compliance with International Maritime Organization (IMO) regulations

All maritime navigation must comply with established maritime authorities' requirements and international law.

### Limitation of liability

**The authors, copyright holders, and contributors shall not be liable for:**
- Any indirect, incidental, special, consequential, exemplary, or punitive damages
- Loss of profits, revenue, data, or business
- Loss of use, goodwill, or reputation
- Personal injury, death, or environmental damage
- Third-party claims or liabilities of any kind

### Mathematical precision limits

Be aware of these technical limitations:
- Results accurate to approximately 6 decimal places at best
- Floating-point arithmetic has inherent precision limits
- Calculations near poles or the international date line may be unreliable
- Long-distance calculations may accumulate rounding errors
- Users must independently verify all results before reliance

### Regulatory compliance

**You are solely responsible for:**
- Determining regulatory compliance for your use case
- Obtaining necessary certifications or approvals
- Conducting independent validation and testing
- Implementing appropriate risk management

### Indemnification

By using this software, you agree to indemnify and hold harmless the authors, copyright holders, and contributors from all claims, damages, losses, and costs (including legal costs) arising from your use or misuse of the software.

### Complete terms

For the complete legal terms, limitations, and disclaimers, please see the [LICENSE](./LICENSE) file.

---

## Licence

MIT License

## Support

For issues or questions, check the JSDoc comments in the library source files.

---

**NaviLib version 0.1.0** | Educational and Research Use Only