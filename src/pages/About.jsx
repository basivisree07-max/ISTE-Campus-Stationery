import { SERVICE_CATEGORIES, SHOP_INFO } from '../data/sampleQueue';

// About Page
export default function About() {
  return (
    <div>
      <h1>About {SHOP_INFO.name}</h1>

      <section className="card">
        <h2>Problem Statement</h2>
        <p>
          Students often wait in long queues at campus stationery shops to
          purchase notebooks, printing materials, stationery items, and other
          supplies without a simple way to check their queue position or current
          token status.
        </p>
      </section>

      <section className="card">
        <h2>Available Services</h2>
        <ul>
          {SERVICE_CATEGORIES.map((service) => (
            <li key={service}>{service}</li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Queue Business Rules</h2>
        <ul>
          <li>Each successful token request receives a unique token number.</li>
          <li>New regular tokens are added to the waiting queue.</li>
          <li>The queue operates on a first-come, first-served basis.</li>
          <li>Only one token is currently served at a time.</li>
          <li>A completed token is removed from the active waiting queue.</li>
          <li>Queue data persists locally in browser LocalStorage.</li>
        </ul>
      </section>
      <section className="card"><h2>Privacy and estimates</h2><p>Public queue and TV views show student names and identifiers in full. Wait estimates use service averages learned from completed tokens, with a small default estimate until enough samples exist. This demo stores data only in this browser and does not synchronize across devices.</p></section>

      <section className="card">
        <h2>Shop Details</h2>
        <p>
          <strong>Location:</strong> {SHOP_INFO.location}
        </p>
        <p>
          <strong>Hours:</strong> {SHOP_INFO.hours}
        </p>
      </section>
    </div>
  );
}
