# Agent Form - Modular Component Structure

This directory contains the modular, refactored components for the Agent Creation/Edit form.

## 📁 Structure

```
_components/
├── agent-form.tsx              # Parent orchestrator component
├── basic-settings.tsx          # Basic agent configuration (name, language, voice, etc.)
├── call-script.tsx             # Call script editor
├── service-description.tsx     # Service/product description editor
├── reference-data.tsx          # File upload with drag & drop
├── tools-section.tsx           # Agent tools toggles (hangup, callback, transfer)
├── test-call.tsx               # Test call form (sticky sidebar)
├── collapsible-section.tsx     # Reusable collapsible card wrapper
├── form-field-wrapper.tsx      # Reusable field wrapper with error display
├── optimized-input.tsx         # Performance-optimized input with transitions
├── optimized-textarea.tsx      # Performance-optimized textarea with transitions
└── index.ts                    # Barrel export file
```

## 🎯 Component Responsibilities

### `agent-form.tsx` (Parent)
- **Purpose**: Orchestrates all child components and manages global state
- **State Management**: Holds all form state centrally
- **Logic**: Save handler, form submission, data collection
- **Props**: Mode (create/edit), initial data, languages

### `basic-settings.tsx`
- **Purpose**: Core agent configuration form
- **State**: Receives state & setters from parent
- **Logic**: 
  - Calculates missing required fields badge
  - Renders form fields for agent name, description, call type, language, voice, prompt, model
  - Latency and speed sliders
- **Encapsulation**: Self-contained UI for basic settings section

### `call-script.tsx`
- **Purpose**: Textarea for call script with character counter
- **State**: Value and onChange callback
- **Logic**: Character length validation and display
- **Encapsulation**: Standalone section, no dependencies

### `service-description.tsx`
- **Purpose**: Textarea for service/product description
- **State**: Value and onChange callback
- **Logic**: Character length validation and display
- **Encapsulation**: Identical pattern to call-script, reusable

### `reference-data.tsx`
- **Purpose**: File upload with drag & drop functionality
- **State**: Uses `useFileUpload` hook internally
- **Logic**: 
  - File type validation
  - Drag and drop handlers
  - File list display with size formatting
  - File removal
- **Encapsulation**: Fully self-contained with its own hook

### `tools-section.tsx`
- **Purpose**: Agent tools configuration (switches)
- **State**: Receives boolean states and setters from parent
- **Logic**: Toggle switches for hangup, callback, transfer
- **Encapsulation**: Self-contained switches section

### `test-call.tsx`
- **Purpose**: Test call form in sticky sidebar
- **State**: Receives test call fields and setters from parent
- **Logic**: 
  - Test call form validation
  - Phone number input with country selector
  - Callback for initiating test call
- **Encapsulation**: Standalone sticky card component

### `collapsible-section.tsx`
- **Purpose**: Reusable wrapper for collapsible sections
- **State**: Internal open/close state
- **Props**: Title, description, badge count, default open state
- **Usage**: Wraps all form sections for consistent UI

### `form-field-wrapper.tsx`
- **Purpose**: Reusable wrapper for form fields with validation
- **State**: Accesses validation errors from context
- **Logic**: 
  - Displays field-specific validation errors
  - Shows character count for text inputs
  - Applies error styling to wrapped inputs
- **Encapsulation**: Reduces boilerplate across all form fields

### `optimized-input.tsx`
- **Purpose**: Performance-optimized input component
- **State**: Maintains local state for immediate updates
- **Logic**: 
  - Uses React transitions for non-blocking parent updates
  - Syncs local state with prop changes
  - Prevents input lag during context re-renders
- **Encapsulation**: Drop-in replacement for standard Input component

### `optimized-textarea.tsx`
- **Purpose**: Performance-optimized textarea component
- **State**: Maintains local state for immediate updates
- **Logic**: 
  - Uses React transitions for non-blocking parent updates
  - Syncs local state with prop changes
  - Prevents input lag during context re-renders
- **Encapsulation**: Drop-in replacement for standard Textarea component

## 🔄 Data Flow

```
page.tsx
   └─> Fetches languages (server action)
       └─> AgentForm (parent)
           ├─> BasicSettings (props drilling)
           ├─> CallScript (props drilling)
           ├─> ServiceDescription (props drilling)
           ├─> ReferenceData (internal state via hook)
           ├─> ToolsSection (props drilling)
           └─> TestCall (props drilling)
```

## 🎨 Benefits of This Structure

1. **Modularity**: Each component has a single responsibility
2. **Reusability**: Components can be used independently
3. **Maintainability**: Easy to locate and modify specific features
4. **Testability**: Each component can be tested in isolation
5. **Readability**: Parent component is clean and declarative
6. **Scalability**: Easy to add new sections following the same pattern
7. **Performance**: Optimized components prevent input lag and unnecessary re-renders
8. **Consistency**: FormFieldWrapper ensures uniform error handling and validation display

## 🔧 Usage Example

```tsx
import { AgentForm } from "./_components/agent-form";

// In your page
<AgentForm 
  mode="create" 
  languages={languages}
  initialData={existingData} // Optional for edit mode
/>
```

## 📝 Adding New Sections

To add a new section:

1. Create a new component file (e.g., `new-section.tsx`)
2. Define props interface with state and setters needed
3. Wrap content in `<CollapsibleSection>` if collapsible
4. Import and use in `agent-form.tsx` parent
5. Add state management in parent if needed
6. Export from `index.ts`

## 🔗 Related Files

- **Actions**: `../_actions/agent.actions.ts` - API calls
- **Hooks**: 
  - `../_hooks/use-file-upload.ts` - File upload logic
  - `../_hooks/use-form-field.ts` - Performance-optimized field handlers
  - `../_hooks/agent-form-context.tsx` - Global form state and context
  - `../_hooks/use-agent-save.ts` - Save logic with validation
- **Schema**: `../_schema/agent.schema.ts` - Zod validation schema, types, and utilities
