

function LoginPage() {
  return (
    <div className="container">
      <div className="left-panel">
        <div className="logo">
          <img
            src="https://cdn-icons-png.flaticon.com/512/3212/3212608.png"
            alt="logo"
          />
        </div>

        <h1>PROJECT</h1>
        <h2>SPHERE</h2>

        <h3>Showcase</h3>
        <h3>Discover</h3>

        <p className="inspire">GET INSPIRED.</p>

        <p className="description">
          Project Sphere is a platform for university students to show case
          their projects. A sphere to exchange creative ideas.
        </p>
      </div>

      <div className="right-panel">
        <div className="circle top"></div>
        <div className="circle bottom"></div>

        <h1>
          Welcome Back <span>👋</span>
        </h1>

        <p className="subtitle">Log in to your account</p>

        <form>
          <label>Username</label>
          <input
            type="email"
            placeholder="example@edu.mm"
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
          />

          <button type="submit">Log In</button>

          <a href="/">Login as a guest</a>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;