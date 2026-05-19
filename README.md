# Interior Design Studio (3D Room Configurator)

Welcome to the **Interior Design Studio**, an interactive 3D application built with Angular and BabylonJS. This application allows users to explore a virtual room environment, inspect various pieces of furniture, and manipulate objects within the 3D space.

## Features

- **Interactive 3D Environment**: Full 3D room rendering with realistic lighting, shadows, and textures.
- **Dynamic Camera Views**: Pre-configured camera angles to focus on specific pieces of furniture seamlessly using keyboard shortcuts.
- **Mouse Navigation**: Orbit controls (drag to rotate) and zoom controls (scroll wheel) to freely navigate the virtual space.
- **Object Selection**: Click on any piece of furniture to highlight it and automatically focus the camera on the selected object.
- **Position Configuration**: Fine-tune the position (X, Y, Z axes) of selected furniture pieces using the on-screen control panel.
- **Texture Customization**: Dynamically change wall textures (Floor, Albedo, Crate, Grass) via the dropdown menu.

## Keyboard Shortcuts

- `1` : Sofa View
- `2` : Coffee Table View
- `3` : Floor Lamp View
- `4` : Artwork View
- `5` : Desk View
- `6` : Default Room View
- `R` : Reset camera and deselect active items

## Mouse Controls

- **Click & Drag**: Rotate the camera around the active target.
- **Scroll Wheel**: Zoom in and out.
- **Left Click**: Select and focus on a piece of furniture in the room.

## Development Server Setup

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 17.1.3.

1. Ensure you have Node.js and npm installed.
2. Run `npm install` in the project root to install all dependencies.
3. Run `ng serve` for a development server. 
4. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Build for Production

Run `ng build` to compile the project. The build artifacts will be stored in the `dist/` directory, ready to be deployed to your hosting provider.
