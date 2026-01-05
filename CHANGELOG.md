# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-XX

### Added

- Initial release of surfgeo Node.js SDK
- Core tracking client (`surfgeoClient`)
- Express middleware integration
- Next.js middleware support (App Router and Pages Router)
- Generic Node.js HTTP server wrapper
- TypeScript type definitions
- Comprehensive test suite (unit and integration tests)
- Complete documentation (README, API, Examples, Troubleshooting)
- Example applications for Express, Next.js, and generic HTTP
- CI/CD workflows for testing and publishing
- ESLint and Prettier configuration

### Features

- Non-blocking, fire-and-forget tracking
- Zero impact on application performance
- Automatic request metadata capture
- Configurable timeout (10-100ms)
- Debug mode for development
- Support for Node.js 16+
- Works with Express, Next.js, and any Node.js HTTP server

