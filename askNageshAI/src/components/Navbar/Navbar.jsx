function Navbar() {
    return (
      <nav className="navbar">
        <div className="navbar-container">
          <div className="logo">
            <div className="logo-mark">N</div>
  
            <div className="logo-text">
              <div className="logo-title">
                Ask Nagesh AI
              </div>
  
              <div className="logo-subtitle">
                AI-powered professional assistant
              </div>
            </div>
          </div>
  
          <div className="nav-status">
            <span className="status-dot"></span>
            <span>Online</span>
          </div>
        </div>
      </nav>
    );
  }
  
  export default Navbar;