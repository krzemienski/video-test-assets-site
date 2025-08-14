# Overview

This is a video test assets portal - a developer-focused web application that provides a searchable, filterable catalog of video streaming test assets. The application serves as a centralized resource for video engineers, QA teams, and developers to discover and access various streaming formats including HLS, DASH, CMAF, and raw video files. It features comprehensive metadata for each asset including protocols, codecs, resolution, HDR support, and hosting information.

# User Preferences

Preferred communication style: Simple, everyday language.
Default theme: Dark mode by default (changed from system preference to always start in dark mode).

# System Architecture

## Frontend Architecture
The client is built as a modern React single-page application using:
- **React 18** with TypeScript for type safety and modern React features
- **Wouter** for lightweight client-side routing instead of React Router
- **TanStack Query** for server state management and caching
- **Tailwind CSS** with custom CSS variables for styling and theming
- **Radix UI** components via shadcn/ui for accessible, unstyled UI primitives
- **Vite** as the build tool and development server

## Backend Architecture  
The server follows a minimal Express.js pattern:
- **Express** server with TypeScript for API endpoints (currently minimal)
- **In-memory storage** implementation with interface for future database integration
- **Development/production build pipeline** using esbuild for server bundling
- **Static file serving** in production with Vite dev server in development

## Data Management
The application uses a hybrid approach for asset data:
- **Static JSON data** (`client/src/data/assets.json`) containing preprocessed asset metadata
- **Client-side filtering and search** using custom search algorithms
- **Faceted navigation** with dynamic count calculations for protocols, codecs, resolutions, HDR types, and hosts
- **Type-safe data models** defined in shared schema files

## UI/UX Architecture
- **Component-based design system** using shadcn/ui components
- **Responsive layout** with collapsible sidebar navigation
- **Dark/light theme support** with persistent theme storage
- **Keyboard shortcuts** (Cmd+K for search, Escape to close modals)
- **Accessible design** following WCAG guidelines via Radix primitives

## Search and Filtering
- **Real-time search** across asset metadata with relevance scoring
- **Multi-faceted filtering** by protocol, codec, resolution, HDR support, container format, and host
- **Filter combination** with visual filter pills and clear-all functionality
- **URL state management** for shareable filtered views (architecture prepared)

## Database Integration Preparation
The codebase includes Drizzle ORM configuration targeting PostgreSQL:
- **Schema definitions** in `shared/schema.ts` for future database models
- **Storage interface** pattern allowing easy swapping from in-memory to database storage
- **Migration support** via Drizzle Kit with PostgreSQL dialect configured

# External Dependencies

## Core Framework Dependencies
- **@neondatabase/serverless** - PostgreSQL driver for Neon database (configured but not currently used)
- **drizzle-orm & drizzle-kit** - Type-safe ORM and migration toolkit for future database integration
- **express** - Web framework for API server
- **vite** - Frontend build tool and development server

## UI and Styling
- **@radix-ui/* components** - Accessible headless UI primitives for all interactive components
- **tailwindcss** - Utility-first CSS framework with custom design system
- **class-variance-authority** - Utility for managing component variant classes
- **lucide-react** - Icon library for consistent iconography

## State Management and Data Fetching
- **@tanstack/react-query** - Server state management and caching
- **react-hook-form & @hookform/resolvers** - Form handling with validation
- **zod** - Runtime type validation and schema parsing

## Development and Build Tools
- **typescript** - Static type checking
- **@vitejs/plugin-react** - Vite plugin for React support
- **@replit/vite-plugin-runtime-error-modal** - Development error overlay
- **esbuild** - Fast bundler for server-side code

## Asset Data Source
The application currently uses static JSON data but is architecturally prepared to consume:
- **CSV data ingestion** (mentioned in PRD documents)
- **External video hosting services** (Netflix, Fraunhofer, Apple, etc.)
- **Database-driven asset catalog** via the prepared Drizzle/PostgreSQL setup