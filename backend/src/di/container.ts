/**
 * Dependency Injection Container
 *
 * Simple service container for managing and injecting dependencies.
 * Provides a centralized registry of services and their dependencies.
 */

type ServiceFactory<T> = (container: ServiceContainer) => T;
type ServiceInstance = any;

export interface ServiceDefinition<T> {
  factory: ServiceFactory<T>;
  singleton?: boolean;
  instance?: T;
}

/**
 * Simple DI Container implementation
 */
export class ServiceContainer {
  private services = new Map<string, ServiceDefinition<any>>();
  private singletons = new Map<string, ServiceInstance>();

  /**
   * Register a service factory
   */
  register<T>(
    name: string,
    factory: ServiceFactory<T>,
    options: { singleton?: boolean } = {}
  ): void {
    this.services.set(name, {
      factory,
      singleton: options.singleton ?? true,
    });
  }

  /**
   * Resolve a service by name
   */
  resolve<T>(name: string): T {
    const definition = this.services.get(name);

    if (!definition) {
      throw new Error(`Service '${name}' is not registered`);
    }

    // If singleton and already instantiated, return cached instance
    if (definition.singleton && this.singletons.has(name)) {
      return this.singletons.get(name) as T;
    }

    // Create new instance
    const instance = definition.factory(this) as T;

    // Cache if singleton
    if (definition.singleton) {
      this.singletons.set(name, instance);
    }

    return instance;
  }

  /**
   * Check if a service is registered
   */
  has(name: string): boolean {
    return this.services.has(name);
  }

  /**
   * Clear all cached singletons
   */
  clearSingletons(): void {
    this.singletons.clear();
  }

  /**
   * Get all registered service names
   */
  getServiceNames(): string[] {
    return Array.from(this.services.keys());
  }
}

/**
 * Create and configure the default service container
 */
export function createApplicationContainer(): ServiceContainer {
  const container = new ServiceContainer();

  // Register services in order of dependency
  // Note: Services are registered with factories that will be called on first resolution

  container.register(
    "projectManager",
    (c) => {
      // Import here to avoid circular dependencies
      const { ProjectManager } = require("../services/project-manager");
      return new ProjectManager();
    },
    { singleton: true }
  );

  container.register(
    "sessionManager",
    (c) => {
      const { SessionManager } = require("../services/session-manager");
      return new SessionManager();
    },
    { singleton: true }
  );

  container.register(
    "taskManager",
    (c) => {
      const { getTaskManager } = require("../services/task-manager");
      return getTaskManager();
    },
    { singleton: true }
  );

  container.register(
    "jsonlReader",
    (c) => {
      const { JsonlReader } = require("../services/jsonl-reader");
      return new JsonlReader();
    },
    { singleton: true }
  );

  container.register(
    "docIndexer",
    (c) => {
      const { DocIndexer } = require("../services/doc-indexer");
      return new DocIndexer();
    },
    { singleton: true }
  );

  container.register(
    "markdownReader",
    (c) => {
      const { MarkdownReader } = require("../services/markdown-reader");
      return new MarkdownReader();
    },
    { singleton: true }
  );

  return container;
}

// Global container instance
let globalContainer: ServiceContainer | null = null;

/**
 * Get or create the global service container
 */
export function getGlobalContainer(): ServiceContainer {
  if (!globalContainer) {
    globalContainer = createApplicationContainer();
  }
  return globalContainer;
}

/**
 * Reset the global container (useful for testing)
 */
export function resetGlobalContainer(): void {
  if (globalContainer) {
    globalContainer.clearSingletons();
  }
  globalContainer = null;
}
