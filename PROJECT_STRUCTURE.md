# NaviLib project structure

## Directory layout

```
navi/
├── index.js                 # Main entry point, exports all public APIs
├── package.json             # Package configuration
├── README.md                # Comprehensive user documentation
├── QUICK_REFERENCE.md       # API quick reference guide
└── lib/
    ├── Bearing.js           # Bearing class and operations
    ├── Coordinate.js        # Latitude and Longitude classes
    ├── Navigation.js        # Track and Position calculators (Nav Problems)
    ├── Constants.js         # WGS84 ellipsoid, angular, and coordinate constants
    ├── Validators.js        # Comprehensive input validation suite
    ├── Converters.js        # Angular and coordinate conversion utilities
    └── Errors.js            # Custom error classes for mission-critical apps
```

## Module dependencies

```
index.js
├── Bearing.js
│   ├── Constants.js
│   ├── Errors.js
│   │   └── [built-in Error]
│   ├── Validators.js
│   │   ├── Constants.js
│   │   └── Errors.js
│   └── Converters.js
│       ├── Constants.js
│       └── Errors.js
│
├── Coordinate.js
│   ├── Constants.js
│   ├── Errors.js
│   ├── Validators.js
│   │   ├── Constants.js
│   │   └── Errors.js
│   └── Converters.js
│       ├── Constants.js
│       └── Errors.js
│
├── Navigation.js
│   ├── Constants.js
│   ├── Errors.js
│   ├── Validators.js
│   ├── Converters.js
│   └── Coordinate.js
│
├── Constants.js
├── Errors.js
├── Validators.js
└── Converters.js
```

All dependencies are internal (no external npm packages required).

## Browser compatibility

- Chrome/Chromium 14+
- Firefox 6+
- Safari 5+
- Edge 12+
- Node.js 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

Requires ES6 module support (use bundler for older browsers).

---

**NaviLib project structure v0.1.0**
