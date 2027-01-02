import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/landing.css';

const CHIP_DOT = {
  width: '9px',
  height: '9px',
  borderRadius: '50%',
};

export function SplashPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const root = document.documentElement;
    const { body } = document;
    root.classList.add('nv-landing-locked');
    body.classList.add('nv-landing-locked');

    return () => {
      root.classList.remove('nv-landing-locked');
      body.classList.remove('nv-landing-locked');
    };
  }, []);

  return (
    <div className="nv-landing-page">
      <div className="nv-landing">
        <svg
          className="nv-map"
          aria-hidden="true"
          viewBox="0 0 390 844"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <path
            d="M-20 620C110 560 240 700 420 590M-20 780L420 720M90 520L60 860M310 520L350 860"
            stroke="#FFFFFF"
            strokeWidth="18"
          />
          <path d="M-20 700C100 660 190 820 420 760" stroke="#A9DDF0" strokeWidth="30" />
          <circle cx="80" cy="640" r="70" fill="#C9B8FF" />
          <circle cx="330" cy="760" r="80" fill="#A5F0E4" />
          <path
            d="M-20 190C90 150 130 90 240 110S370 60 420 20"
            stroke="#BFE9F2"
            strokeWidth="34"
          />
          <path
            d="M118 265L262 288L258 390L122 380ZM320 290L400 280L400 400L322 405ZM-10 140L58 132L64 225L-10 232Z"
            fill="#DCE3FF"
          />
          <g stroke="#FFFFFF">
            <path d="M-20 120L410 60" strokeWidth="14" />
            <path d="M-20 250C100 230 250 300 410 260" strokeWidth="18" />
            <path d="M-20 400L410 440" strokeWidth="14" />
            <path d="M70 -20L110 540" strokeWidth="12" />
            <path d="M300 -20C270 150 340 300 290 540" strokeWidth="16" />
            <path d="M190 -20L170 180L60 330L40 540" strokeWidth="7" />
            <path d="M-20 30L200 190L410 370" strokeWidth="7" />
          </g>
          <ellipse
            className="ring"
            cx="195"
            cy="341"
            rx="92"
            ry="28"
            stroke="#416BFF"
            strokeWidth="2"
          />
          <ellipse
            className="ring"
            cx="195"
            cy="341"
            rx="92"
            ry="28"
            stroke="#8B52FF"
            strokeWidth="2"
            style={{ animationDelay: '1.8s' }}
          />
          <path
            className="way"
            d="M40 490C50 420 150 470 175 420S150 370 195 341"
            stroke="#416BFF"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="40" cy="490" r="8" fill="#FFFFFF" stroke="#8B52FF" strokeWidth="4" />
        </svg>

        <div
          className="chip"
          style={{ left: '6.15%', top: '11.4%', animationDelay: '-0s' }}
        >
          <span style={{ ...CHIP_DOT, background: '#8B52FF' }} />
          Kuliner
        </div>
        <div
          className="chip"
          style={{ right: '9.2%', top: '17.8%', animationDelay: '-1.3s' }}
        >
          <span style={{ ...CHIP_DOT, background: '#14BFAF' }} />
          Kriya
        </div>
        <div
          className="chip"
          style={{ left: '5.1%', top: '43.8%', animationDelay: '-2.2s' }}
        >
          <span style={{ ...CHIP_DOT, background: '#416BFF' }} />
          Fashion
        </div>
        <div
          className="chip"
          style={{ right: '9%', top: '48%', animationDelay: '-3.1s' }}
        >
          <span style={{ ...CHIP_DOT, background: '#8B52FF' }} />
          Investor
        </div>

        <div className="logo nv-logo">
          <svg
            role="img"
            aria-label="Logo NaviBiz"
            viewBox="370 170 260 300"
          >
            <defs>
              <linearGradient
                id="lg"
                x1="400"
                y1="430"
                x2="615"
                y2="200"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0" stopColor="#8B52FF" />
                <stop offset=".5" stopColor="#416BFF" />
                <stop offset="1" stopColor="#25E6D2" />
              </linearGradient>
              <linearGradient id="sh" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset=".5" stopColor="#fff" stopOpacity=".6" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <clipPath id="cp">
                <path d="M547 197C530 187 510 181 487 181C426 181 377 229 377 290C377 335 440 395 496 459C530 416 565 355 583 304L608 327L619 224L527 260L558 287L533 319C518 338 502 347 482 347C451 347 426 322 426 290C426 257 453 231 485 231C494 231 503 232 511 235Z" />
              </clipPath>
              <mask
                id="mk"
                maskUnits="userSpaceOnUse"
                x="340"
                y="140"
                width="320"
                height="360"
              >
                <path
                  className="draw"
                  pathLength="1"
                  d="M534 212C520 205 503 202 486 202C434 202 398 242 398 290C398 340 455 400 492 410C530 395 562 325 585 270"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="124"
                />
              </mask>
            </defs>
            <g className="all">
              <g mask="url(#mk)">
                <path
                  fill="url(#lg)"
                  d="M547 197C530 187 510 181 487 181C426 181 377 229 377 290C377 335 440 395 496 459C530 416 565 355 583 304L558 287L533 319C518 338 502 347 482 347C451 347 426 322 426 290C426 257 453 231 485 231C494 231 503 232 511 235Z"
                />
              </g>
              <path
                className="arrow"
                fill="url(#lg)"
                d="M527 260L619 224L608 327L583 304L558 287Z"
              />
              <path
                className="whole"
                fill="url(#lg)"
                d="M547 197C530 187 510 181 487 181C426 181 377 229 377 290C377 335 440 395 496 459C530 416 565 355 583 304L608 327L619 224L527 260L558 287L533 319C518 338 502 347 482 347C451 347 426 322 426 290C426 257 453 231 485 231C494 231 503 232 511 235Z"
              />
              <g clipPath="url(#cp)">
                <g className="shine">
                  <rect x="270" y="160" width="80" height="320" fill="url(#sh)" />
                </g>
              </g>
              <path
                className="comet"
                pathLength="1"
                d="M534 212C520 205 503 202 486 202C434 202 398 242 398 290C398 340 455 400 492 410C530 395 562 325 585 270"
                fill="none"
                stroke="#F3F6FF"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <circle className="pinDot" cx="496" cy="448" r="11" fill="#25E6D2" />
            </g>
          </svg>
        </div>

        <div className="nv-card">
          <div
            className="nv-brand in"
            style={{ animationDelay: '.3s' }}
          >
            <span className="ch">N</span>
            <span className="ch" style={{ animationDelay: '.1s' }}>
              a
            </span>
            <span className="ch" style={{ animationDelay: '.2s' }}>
              v
            </span>
            <span className="ch" style={{ animationDelay: '.3s' }}>
              i
            </span>
            <span className="ch" style={{ animationDelay: '.4s' }}>
              B
            </span>
            <span className="ch" style={{ animationDelay: '.5s' }}>
              i
            </span>
            <span className="ch" style={{ animationDelay: '.6s' }}>
              z
            </span>
          </div>
          <h1
            className="nv-tagline in"
            style={{ animationDelay: '.5s' }}
          >
            Temukan arah bisnismu
          </h1>
          <p
            className="nv-desc in"
            style={{ animationDelay: '.65s' }}
          >
            Kelola UMKM dan temukan peluang investasi di Kabupaten Bandung.
          </p>
          <div
            className="nv-cta-wrap in"
            style={{ animationDelay: '.8s' }}
          >
            <button
              type="button"
              className="cta nv-cta"
              onClick={() => navigate('/login')}
            >
              <span>Mulai Sekarang</span>
              <span aria-hidden="true" className="nv-cta-icon">
                <svg
                  className="nudge"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#3157E0"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </span>
              <span className="gleam nv-gleam" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
