export function Footer() {
  return (
    <footer className="bg-muted border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="text-sm text-muted-foreground">
              {"© 2024 Government of India - Ministry of Health & Family Welfare"}
            </div>
          </div>
          <div className="flex items-center space-x-6 text-sm">
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              {"Privacy Policy"}
            </a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              {"Terms of Service"}
            </a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              {"Help & Support"}
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
