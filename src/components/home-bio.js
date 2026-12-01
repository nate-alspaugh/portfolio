const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
      font-family: var(--font-geist-mono);
      text-transform: uppercase;
    }

    .manifesto {
      font-size: 16px;
      line-height: 1.75;
      color: rgba(255, 255, 255, 0.9);
      max-width: 372px;
      margin: 0 0 40px;
    }

    .blurb {
      font-size: 16px;
      line-height: 1.75;
      color: rgba(255, 255, 255, 0.6);
      max-width: 372px;
      margin: 0;
    }

    .footnote {
      margin-top: auto;
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 16px;
      line-height: 1.5;
      color: rgba(255, 255, 255, 0.6);
    }

    [hidden] {
      display: none;
    }

    @media (max-width: 1023px) {
      .manifesto,
      .blurb {
        font-size: 14px;
        line-height: 1.65;
      }

      .manifesto {
        margin-bottom: 20px;
      }

      .footnote {
        display: none;
      }
    }

    @media (max-width: 767px) {
      .manifesto,
      .blurb {
        max-width: none;
      }
    }
  </style>

  <p class="manifesto">I love collaborating with product and engineering teams to achieve ambitious goals.</p>
  <p class="blurb">I'm based in the Davis County area with my wife, 5 kids, 2 dogs, <s>3 guinea pigs</s>(RIP) and 1 python.</p>
  <div class="footnote">
    <span>Bountiful, UT</span>
    <span id="weather">—°F • ——</span>
  </div>
`;

const WEATHER_URL = '/api/weather';

class HomeBio extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  async connectedCallback() {
    const el = this.shadowRoot.getElementById('weather');
    try {
      const res = await fetch(WEATHER_URL);
      if (!res.ok) {
        if (el) el.hidden = true;
        return;
      }
      const { temp, label } = await res.json();
      if (typeof temp !== 'number' || Number.isNaN(temp)) {
        if (el) el.hidden = true;
        return;
      }
      if (el) {
        el.hidden = false;
        el.textContent = label ? `${temp}°F • ${label}` : `${temp}°F`;
      }
    } catch {
      if (el) el.hidden = true;
    }
  }
}

customElements.define('home-bio', HomeBio);
