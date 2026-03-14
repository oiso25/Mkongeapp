# Sisal Farm Management System

A comprehensive Angular-based web application for managing sisal farming operations, from farmer registration to harvest tracking.

## Features

- **Farmer Registration**: Register farmers with contact details and GPS coordinates
- **Farm Management**: Register sisal farms with location tracking and GPS coordinates
- **Harvest Tracking**: Record sisal harvests with quantity, quality, and pricing information
- **Process Management**: Track all farming activities from planting to harvesting
- **Reports & Analytics**: Comprehensive reporting with data export functionality
- **Search Functionality**: Search farmers and farms by various criteria
- **GPS Coordinate Capture**: Built-in browser geolocation for easy coordinate capture

## Technology Stack

- **Framework**: Angular 19
- **Language**: TypeScript
- **Styling**: Pure CSS (no frameworks)
- **Data Storage**: LocalStorage
- **Routing**: Angular Router

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

To run the development server:

```bash
ng serve
```

Or:

```bash
npm start
```

Navigate to `http://localhost:4200/` in your browser. The application will automatically reload when you make changes to the source files.

## Building for Production

To build the project for production:

```bash
ng build
```

The build artifacts will be stored in the `dist/` directory.

## Project Structure

```
src/
├── app/
│   ├── pages/
│   │   ├── dashboard/          # Dashboard with overview statistics
│   │   ├── farmers/            # Farmer management with search
│   │   ├── farms/              # Farm management with search
│   │   ├── harvests/           # Harvest tracking
│   │   ├── processes/          # Process management
│   │   └── reports/            # Reports and analytics
│   ├── services/
│   │   └── data.service.ts     # Data management service
│   ├── app.component.ts        # Root component
│   ├── app.config.ts           # App configuration
│   └── app.routes.ts           # Route definitions
├── styles.css                  # Global styles
└── index.html                  # Entry HTML file
```

## Features Details

### Farmer Management
- Register farmers with personal information
- Capture GPS coordinates (latitude/longitude)
- Search farmers by name, email, phone, or address
- View farm count per farmer
- Edit and delete farmer records

### Farm Management  
- Register sisal farms linked to farmers
- Capture farm GPS coordinates
- Search farms by name, location, farmer, or size
- Track farm size in acres
- View process count per farm
- Edit and delete farm records

### Harvest Records
- Record sisal harvests with date, quantity, and quality
- Support multiple units (kg, tons, bags)
- Track pricing and calculate total value
- Quality ratings (excellent, good, fair, poor)
- View statistics and trends

### Process Tracking
- Track farming processes (planting, watering, fertilizing, weeding, harvesting)
- Set process status (planned, in-progress, completed)
- Add detailed descriptions and notes
- View all processes sorted by date

### Reports & Analytics
- Comprehensive system overview
- Farm-level statistics
- Process type breakdown
- Export data as JSON

## Data Persistence

All data is stored in the browser's LocalStorage with the following keys:
- `sisal_farm_farmers` - Farmer records
- `sisal_farm_farms` - Farm records
- `sisal_farm_processes` - Process records
- `sisal_farm_harvests` - Harvest records

## Browser Compatibility

- Modern browsers with LocalStorage support
- Geolocation API support for GPS coordinate capture

## Notes

- This system is specifically designed for **sisal farming** operations
- All farms are pre-configured with "Sisal" as the crop type
- GPS coordinates are required for both farmer and farm registration
- Data is stored locally in the browser and will persist across sessions

## License

This project is for demonstration purposes.
