/** Illustrative pages for the before and after cards, drawn in markup so they stay sharp. */

function Chrome({ url }: { url: string }) {
  return (
    <div className="mock-chrome">
      <i />
      <i />
      <i />
      <span>{url}</span>
    </div>
  )
}

export function Crashing() {
  return (
    <div className="mock mock-crash">
      <Chrome url="my-ai-app.vercel.app" />
      <strong>503</strong>
      <b>Service Unavailable</b>
      <p>112 visitors. The server gave up.</p>
      <code>
        Error: connection pool exhausted
        <br />
        POST /api/orders 500 (8.4 s)
        <br />
        TypeError: cannot read “id” of undefined
      </code>
    </div>
  )
}

const LOAD = [34, 46, 41, 58, 52, 70, 63, 81, 76, 92, 88, 100]

export function Holding() {
  return (
    <div className="mock mock-healthy">
      <Chrome url="app.yourbrand.com" />
      <em>● All systems operational</em>
      <strong>1,00,000</strong>
      <b>users served today</b>
      <div className="mock-bars">
        {LOAD.map((value, i) => (
          <i key={i} style={{ height: `${value}%` }} />
        ))}
      </div>
      <ul>
        <li>
          <span>180 ms</span>p95 latency
        </li>
        <li>
          <span>0.01%</span>error rate
        </li>
        <li>
          <span>12 ms</span>queue wait
        </li>
      </ul>
    </div>
  )
}

export function Generic() {
  return (
    <div className="mock mock-slop">
      <Chrome url="untitled-project-7f3a.app" />
      <b>✨ Revolutionize Your Workflow ✨</b>
      <p>Lorem ipsum dolor sit amet, the next-generation AI-powered solution for everything.</p>
      <div className="mock-buttons">
        <span>Get Started</span>
        <span>Get Started Now</span>
      </div>
      <ul>
        <li>🚀<span>Fast</span></li>
        <li>⚡<span>Powerful</span></li>
        <li>🎯<span>Seamless</span></li>
      </ul>
      <code>Unhandled Runtime Error · hydration failed</code>
    </div>
  )
}

export function Crafted() {
  return (
    <div className="mock mock-crafted">
      <Chrome url="stayloom.com" />
      <nav>
        <span>Loom Stay</span>
        <i>Rooms</i>
        <i>Offers</i>
        <i>Sign in</i>
      </nav>
      <div className="mock-photo" />
      <b>Hill-view suite, Dehradun</b>
      <p>★ 4.9 · free cancellation · instant confirmation</p>
      <div className="mock-book">
        <span>
          ₹4,200 <small>/ night</small>
        </span>
        <em>Reserve</em>
      </div>
    </div>
  )
}
