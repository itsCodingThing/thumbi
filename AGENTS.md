# AGENTS.md

## Project Overview

Thumbi is a Tauri + React desktop application for generating video thumbnails using ffmpeg. The frontend is built with React 19, TypeScript, Vite, Tailwind CSS v4, and shadcn/ui.

## Package Manager

**Always use bun** - do NOT use npm, yarn, pnpm, or other package managers.

## Build Commands

```bash
# Install dependencies (uses bun)
bun install

# Development
bun run dev              # Start Vite dev server
bun run tauri           # Start Tauri dev mode

# Build
bun run build           # TypeScript check + Vite build
bun tauri build         # Build Tauri app for current system
bun run tauri:build-win # Build for Windows (cross-compile)

# Linting & Type Checking
bunx biome check .      # Run Biome linter
bunx biome format .     # Format code
bunx biome check --write .  # Auto-fix lint issues
bunx tsc --noEmit      # TypeScript type check
```

Note: There are currently no tests in this project.

## Code Style

### Formatting & Linting

- **Tool**: Biome (configured in `biome.json`)
- **Indent**: Tabs (not spaces)
- **Quotes**: Double quotes for JavaScript
- **Run linting**: `bunx biome check .`
- **Auto-fix**: `bunx biome check --write .`

### TypeScript

- Strict mode enabled in `tsconfig.json`
- No unused locals or parameters allowed
- Always use explicit types for function parameters and return values
- Use `type` for unions/interfaces when not extending

### Path Aliases

- Use `@/` to import from `src/` directory
- Example: `import { cn } from "@/lib/utils"`

### Components

- shadcn/ui is used for UI components (located in `src/components/ui/`)
- See https://ui.shadcn.com/llms.txt for component documentation
- Use `cva` (class-variance-authority) for component variant styles
- Use Radix UI primitives for complex components
- Always merge classes with `cn()` from `@/lib/utils`
- Export both the component and its variants
- Follow this pattern for component files:

```tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const componentVariants = cva("base-classes", {
  variants: {
    variant: {
      default: "default-styles",
      secondary: "secondary-styles",
    },
    size: {
      default: "h-9 px-4",
      sm: "h-8 px-3",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
})

function Component({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof componentVariants>) {
  return (
    <div
      className={cn(componentVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Component, componentVariants }
```

### State Management

- Use Jotai for atomic state management
- Use SWR for data fetching

### Naming Conventions

- **Components**: PascalCase (e.g., `ThumbnailForm`, `SourceFile`)
- **Files**: kebab-case for components (e.g., `source-file.tsx`), camelCase for utils
- **Variables**: camelCase
- **Constants**: UPPER_SNAKE_CASE for config objects
- **Props interfaces**: `ComponentNameProps` (e.g., `ButtonProps`)

### Imports

- Order: React imports → external libraries → internal aliases → relative paths
- Use `import { type X }` or `import type { X }` for type-only imports
- Example:
```tsx
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
```

### Error Handling

- Use Zod for runtime validation of external data
- Use Sonner for toast notifications
- Wrap async operations in try/catch and show user-friendly errors

### Tailwind CSS

- Tailwind CSS v4 is used with `@tailwindcss/vite`
- Use arbitrary values when needed: `className="[--radius:0.5rem]"`
- Use Tailwind Merge via `cn()` utility for conditional classes

### Tauri Integration

- Frontend communicates with Rust backend via `@tauri-apps/api plugins: `@tauri`
- Use-apps/plugin-dialog`, `@tauri-apps/plugin-shell`, `@tauri-apps/plugin-opener`
- External binaries (ffmpeg, ffprobe) are in `src-tauri/binaries/`

### File Structure

```
src/
├── app.tsx              # Main app component
├── main.tsx             # Entry point
├── app.css              # Global styles
├── components/
│   ├── ui/              # Reusable UI components
│   ├── *.tsx            # Feature components
├── lib/
│   ├── utils.ts         # Utilities (cn, sleep)
│   ├── ffmpeg.ts        # FFmpeg wrapper
│   └── file-dialog.ts   # File dialog helpers
└── assets/              # Static assets
```

### Development Notes

- The app uses Tauri v2 with the new plugin system
- Window is configured in `src-tauri/tauri.conf.json`
- Build targets: all platforms (see `tauri.conf.json`)
- Frontend build output: `dist/`
