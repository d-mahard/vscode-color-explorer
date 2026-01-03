/**
 * Header Component
 *
 * Application header with title and branding
 */

export function Header() {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              VS Code Color Explorer
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Explore and compare VS Code theme colors across versions
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
