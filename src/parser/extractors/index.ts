/**
 * Value extractors for parsing registerColor() calls
 */

export { parseRegisterColorArgs } from './ArgumentExtractor';
export { parseDefaults, extractThemeValues } from './DefaultsExtractor';
export {
  extractDependencies,
  extractDependenciesFromValue,
  resolveVariableReferences,
} from './DependencyExtractor';
