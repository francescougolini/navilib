# API quick reference

## Importing

```javascript
// Import all main components
import { 
  Bearing, Latitude, Longitude, Track, Position 
} from '@navilib/navigation';

// Import utilities
import { 
  toRadians, toDegrees, validateLatitude, roundTo 
} from '@navilib/navigation';

// Import constants
import { 
  WGS84, COORDINATE_BOUNDS, BEARING_TYPE 
} from '@navilib/navigation';

// Import errors
import { 
  NaviLibError, LatitudeError, BearingError 
} from '@navilib/navigation';
```

## Bearing operations

| Operation | Method | Returns |
|-----------|--------|---------|
| Create bearing | `new Bearing(45)` | Bearing |
| Get circular bearing | `bearing.getCircular()` | number |
| Get cardinal | `bearing.getCardinalDirection()` | string |
| Get reciprocal | `bearing.reciprocal()` | Bearing |
| Offset bearing | `bearing.offset(10)` | Bearing |
| Parse from string | `Bearing.fromString("N45°E")` | Bearing |

## Coordinate operations

| Operation | Latitude | Longitude |
|-----------|----------|-----------|
| Create | `new Latitude(48.8566)` | `new Longitude(2.3522)` |
| Get decimal | `lat.getDecimal()` | `lon.getDecimal()` |
| Format DMS | `lat.formatDMS()` | `lon.formatDMS()` |
| Format Deg/Min | `lat.formatDegMin()` | `lon.formatDegMin()` |
| Get cardinal | `lat.getCardinal()` → "N" | `lon.getCardinal()` → "E" |
| Get DMS components | `lat.getDMS()` | `lon.getDMS()` |
| Parse from string | `Latitude.fromString("48 51.396 N")` | `Longitude.fromString("2 21.132 E")` |

## Navigation calculations

### Track (first problem)
```javascript
const track = new Track();
track.setFromPositions(latA, lonA, latB, lonB);
track.getBearing();       // 0-360°
track.getDistance();      // Nautical miles
```

### Position (second problem)
```javascript
const position = new Position();
position.setFromTrack(latitude, longitude, bearing, distance);
position.getLatitude();   // Latitude object
position.getLongitude();  // Longitude object
```

## Error handling

```javascript
try {
  // Operation
  const lat = new Latitude(95);
} catch (error) {
  console.log(error.code);    // Error classification
  console.log(error.message); // Human-readable message
  console.log(error.context); // Additional context data
}
```

## Common error codes

| Code | Meaning | Thrown By |
|------|---------|-----------|
| `LATITUDE_ERROR` | Latitude outside [-90, 90] | Latitude constructor |
| `LONGITUDE_ERROR` | Longitude outside [-180, 180] | Longitude constructor |
| `BEARING_ERROR` | Bearing outside [0, 360] | Bearing constructor |
| `PARSE_ERROR` | Cannot parse string input | fromString() methods |
| `CONVERSION_ERROR` | Format conversion failed | Conversion functions |
| `CALCULATION_ERROR` | Calculation failed | Track, Position |

## Precision defaults

| Item | Precision | Use Case |
|------|-----------|----------|
| Bearing | 6 decimal places | Standard output |
| Distance | 6 decimal places | Nautical miles |
| Coordinates | 6 decimal places | Output formatting |
| Ellipsoid iterations | 8 | Accuracy |

## Constants summary

```javascript
// Ellipsoid
WGS84.SEMI_MAJOR_AXIS       // Earth's equatorial radius
WGS84.SEMI_MINOR_AXIS       // Earth's polar radius

// Angular
ANGULAR.MINUTES_PER_DEGREE  // 60
ANGULAR.SECONDS_PER_DEGREE  // 3600

// Distance
DISTANCE.NAUTICAL_MILES_PER_DEGREE // 60
DISTANCE.METRES_PER_NAUTICAL_MILE  // 1852

// Bounds
COORDINATE_BOUNDS.LATITUDE_MIN   // -90
COORDINATE_BOUNDS.LATITUDE_MAX   // 90
COORDINATE_BOUNDS.LONGITUDE_MIN  // -180
COORDINATE_BOUNDS.LONGITUDE_MAX  // 180

// Bearing types
BEARING_TYPE.CIRCULAR      // 0-360°
BEARING_TYPE.SEMICIRCULAR  // 0-180° with N/S prefix
BEARING_TYPE.QUADRANTAL    // 0-90° with N/S and E/W
```

## Coordinate format examples

### Decimal degrees
```
48.8566° N, 2.3522° E
-33.8688° S, 151.2093° E
Precision: 4-6 decimal places for nautical use
```

### Degrees and decimal minutes (DegMin)
```
48° 51.396′ N, 2° 21.132′ E
33° 52.128′ S, 151° 12.558′ E
Precision: 3-4 decimal places for minutes
```

### Degrees, minutes, seconds (DMS)
```
48° 51′ 23.76″ N, 2° 21′ 7.92″ E
33° 52′ 7.68″ S, 151° 12′ 33.48″ E
Precision: 1-2 decimal places for seconds
```

### Quadrantal bearing
```
N45°E     (Northeast 45°)
S30°W     (Southwest 30°)
Quadrantal angle: 0-90°
Cardinal directions: N/S, E/W
```

## Method chaining

```javascript
// Fluent API for calculations
const bearing = new Bearing(45)
  .offset(10)           // 55°
  .reciprocal()         // Opposite heading
  .getCircular();

// Track calculation chain
new Track()
  .setFromPositions(lat1, lon1, lat2, lon2)
  .getBearing();
```

## Validation pattern

```javascript
import { validateLatitude, validateLongitude } from '@navilib/navigation';

try {
  validateLatitude(input);
  validateLongitude(input);
  // Proceed with calculation
} catch (error) {
  // Handle error appropriately
  console.error(`Invalid input: ${error.message}`);
}
```

## Common use cases

### Case 1: parse user input
```javascript
try {
  const lat = Latitude.fromString(userInput);
  const lon = Longitude.fromString(userInput);
} catch (error) {
  displayError(error.message);
}
```

### Case 2: calculate navigation track
```javascript
const track = new Track()
  .setFromPositions(startLat, startLon, endLat, endLon);

console.log(`Steer ${track.getBearingRounded()}°`);
console.log(`Distance ${track.getDistanceRounded()} nm`);
```

### Case 3: project position forward
```javascript
const destination = new Position()
  .setFromTrack(currentLat, currentLon, heading, distance);

const lat = destination.getLatitude().formatDegMin();
const lon = destination.getLongitude().formatDegMin();
console.log(`Forecast position: ${lat}, ${lon}`);
```

### Case 4: convert bearing format
```javascript
const bearing = new Bearing(315);
console.log(bearing.getCardinalDirection()); // "NW"
console.log(bearing.reciprocal().getCircular()); // 135 (opposite)
```

---

**API quick reference v0.1.0**
