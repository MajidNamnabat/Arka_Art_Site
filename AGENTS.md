# Arka Art storefront

These instructions apply throughout the repository. Keep code and documentation focused on delivering a fast, lightweight shopping experience.

## Storefront

- Use [Arka Art](https://arka-art.com/) as the visual and shopping-flow reference. Review the relevant pages at mobile and desktop widths before changing the interface.
- Make products easy to browse. Keep prices, product details, and purchase actions easy to find on small screens.
- Serve responsive images with reserved dimensions to prevent layout shifts. Lazy-load offscreen images and prioritize the main product image when it appears above the fold.
- Prefer server-rendered content in Next.js. Limit client-side JavaScript to interactive features and avoid unnecessary dependencies and duplicate requests.

## Architecture

- `/front` contains the Next.js frontend. Keep API calls and response mapping in dedicated data-fetching utilities. Pass display data and callbacks to view components.
- `/back` contains the Express backend. Follow an MVC-style organization. Controllers handle HTTP requests and responses, services implement business rules, and the data-access layer owns TypeORM repositories and queries.
- Use data transfer objects (DTOs) when moving data across boundaries. Validate incoming requests and map results to response DTOs. Keep TypeORM entities internal to the backend.
- Update API documentation and frontend consumers together when a contract changes.

## Frontend design system

Follow Atomic Design from atoms → molecules → organisms → templates → pages.

- Keep atoms free of domain logic. Combine atoms into molecules and compose organisms from smaller components. For example, a button and quantity input can form a purchase control within a product details section.
- Reserve routing and data loading for templates and pages. Delegate fetching to the dedicated utilities.
- Reuse shared design tokens and theme utilities for colors, spacing, and typography. Define missing tokens centrally and avoid redeclaring values in components.
- Prefer concise Tailwind utility classes for layout and spacing. Extract recurring utility combinations into reusable components.
- Start with shadcn/ui components. Extend them through documented variants, slots, or wrappers to avoid duplicating styles.
- Add or update Storybook stories for every new or changed UI component. Include args and controls that demonstrate token usage and applicable shadcn/ui variants.

## Development and repository hygiene

- Write clear, self-documenting code. Comment only when behavior is non-obvious.
- Keep configuration changes minimal. Explain tooling changes in the commit message.
- Keep documentation aligned with implemented behavior and available commands.
- Keep `.gitignore` current. Exclude build artifacts, dependency directories, environment files, and editor-specific settings from commits.
- Write meaningful commit messages that summarize the changes.

## Verification

- Do not create unit tests.
- Before committing, follow the project's formatting conventions and run available formatting, lint, and relevant existing test scripts where feasible. Check the affected package manifests for script names.
- For storefront changes, verify the affected shopping flow on mobile and desktop. Check image loading, keyboard navigation, and layout stability.
- In the final summary, list the commands executed and their results. Identify skipped checks and explain why they could not run.
