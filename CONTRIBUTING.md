# Contributing

Halfpan is a personal project by [Arun Neupane](https://github.com/arundada9000). It is open source under the MIT License. For anything bigger than a small fix, please open an issue first, so that nobody works for nothing.

## What helps most

- [Report a bug](https://github.com/arundada9000/color-picker/issues/new?template=bug_report.yml). The picture or the color code that caused it helps most.
- [Suggest something](https://github.com/arundada9000/color-picker/issues/new?template=feature_request.yml).
- Tell me when a guide or a hint is wrong or hard to follow.

## Sending a change

1. Read [the architecture](docs/ARCHITECTURE.md) and [the design system](docs/DESIGN-SYSTEM.md).
2. Keep it to one thing. Add a test when you change the color math.
3. Run these before you open a pull request:

   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   npm run check
   npm run smoke
   ```

4. Write commit messages like `fix(extract): ignore clear pixels`. The types in use are `feat`, `fix`, `docs`, `test`, `build`, `ci`, `refactor` and `chore`.

By sending code you agree that it is published under the [MIT License](LICENSE).

Be kind. The [code of conduct](CODE_OF_CONDUCT.md) applies everywhere in the project.
