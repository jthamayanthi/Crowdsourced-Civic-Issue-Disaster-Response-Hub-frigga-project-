const stack = ['MongoDB', 'Express', 'React', 'Node.js', 'Leaflet maps', 'JWT auth'];

export default function About() {
  return (
    <section className="page narrow">
      <h1>About CivicConnect</h1>
      <p>CivicConnect lets residents report civic problems and disasters, shows them on a live map, and gives responders one place to track and update the response.</p>

      <h2 id="developer">About the developer</h2>
      <article className="card dev-card">
        <div className="dev-avatar" aria-hidden="true">TJ</div>
        <div>
          <h3>Developed by THAMAYANTHI J</h3>
          <p>CivicConnect was designed and built end to end by Thamayanthi J as a full-stack MERN project: the React front end, the Express and MongoDB API, authentication, the live issue map and the disaster alert system.</p>
          <ul className="tags" aria-label="Technologies used">
            {stack.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </div>
      </article>

      <h2 id="privacy">Privacy policy</h2>
      <p>We store your name, email and the reports you submit. Passwords are hashed and never shown. We do not sell your data.</p>
      <h2 id="terms">Terms of service</h2>
      <p>Submit accurate reports only. Deliberately false reports may be removed. For life-threatening emergencies, call 112 first.</p>
      <h2 id="contact">Contact us</h2>
      <p>Write to support@civicconnect.example.</p>
    </section>
  );
}
